#!/usr/bin/env bash
set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

log_info()  { echo -e "${BLUE}[INFO]${NC}  $*"; }
log_ok()    { echo -e "${GREEN}[OK]${NC}    $*"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }
log_error() { echo -e "${RED}[ERROR]${NC} $*"; }

check_dependency() {
  if ! command -v "$1" &>/dev/null; then
    log_error "$1 is not installed."
    exit 1
  fi
  log_ok "$1 found"
}

die() {
  log_error "$1"
  exit 1
}

load_env() {
  local env_file="${1:-.env}"
  if [ -f "$env_file" ]; then
    set -a
    source "$env_file"
    set +a
    log_ok "Loaded environment from $env_file"
  else
    log_warn ".env file not found at $env_file. Using existing environment."
  fi
}

usage() {
  echo "Usage: $0 {production|staging} [options]"
  echo ""
  echo "Options:"
  echo "  --env-file FILE     Path to environment file"
  echo "  --skip-build        Skip Docker image build"
  echo "  --skip-migrate      Skip database migrations"
  echo "  --skip-tests        Skip smoke tests"
  echo "  --tag TAG           Docker image tag (default: git SHA)"
  echo "  --registry URL      Container registry URL"
  echo "  --rollback          Rollback to previous deployment"
  echo "  --help              Show this help"
  exit 1
}

ENVIRONMENT="${1:-}"
shift 2>/dev/null || true
SKIP_BUILD=false
SKIP_MIGRATE=false
SKIP_TESTS=false
DOCKER_TAG=""
REGISTRY=""
ROLLBACK=false
ENV_FILE=".env"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --env-file)    ENV_FILE="$2"; shift 2 ;;
    --skip-build)  SKIP_BUILD=true; shift ;;
    --skip-migrate) SKIP_MIGRATE=true; shift ;;
    --skip-tests)  SKIP_TESTS=true; shift ;;
    --tag)         DOCKER_TAG="$2"; shift 2 ;;
    --registry)    REGISTRY="$2"; shift 2 ;;
    --rollback)    ROLLBACK=true; shift ;;
    --help)        usage ;;
    *)             log_error "Unknown option: $1"; usage ;;
  esac
done

case "$ENVIRONMENT" in
  production|prod)
    ENVIRONMENT="production"
    COMPOSE_FILE="docker/docker-compose.prod.yml"
    ;;
  staging)
    ENVIRONMENT="staging"
    COMPOSE_FILE="docker/docker-compose.prod.yml"
    ;;
  *)
    usage
    ;;
esac

check_dependency "docker"
check_dependency "docker compose"

load_env "$ENV_FILE"

GIT_SHA="${DOCKER_TAG:-$(git rev-parse --short HEAD 2>/dev/null || echo "latest")}"
BACKEND_IMAGE="${REGISTRY:+$REGISTRY/}nexushr-backend:${GIT_SHA}"
FRONTEND_IMAGE="${REGISTRY:+$REGISTRY/}nexushr-frontend:${GIT_SHA}"
DEPLOY_TIMESTAMP=$(date +%Y%m%d%H%M%S)
DEPLOY_LOG="deploy-${ENVIRONMENT}-${DEPLOY_TIMESTAMP}.log"

log_info "Deploying to ${CYAN}${ENVIRONMENT}${NC}"
log_info "Git SHA: ${GIT_SHA}"
log_info "Backend image: ${BACKEND_IMAGE}"
log_info "Frontend image: ${FRONTEND_IMAGE}"

if [ "$ROLLBACK" = true ]; then
  log_warn "Performing rollback..."
  PREVIOUS_TAG=$(cat ".${ENVIRONMENT}-previous-tag" 2>/dev/null || echo "")
  if [ -z "$PREVIOUS_TAG" ]; then
    die "No previous deployment tag found for rollback."
  fi
  BACKEND_IMAGE="${REGISTRY:+$REGISTRY/}nexushr-backend:${PREVIOUS_TAG}"
  FRONTEND_IMAGE="${REGISTRY:+$REGISTRY/}nexushr-frontend:${PREVIOUS_TAG}"
  log_info "Rolling back to tag: ${PREVIOUS_TAG}"
fi

if [ "$SKIP_BUILD" = false ] && [ "$ROLLBACK" = false ]; then
  log_info "Building Docker images..."

  DOCKER_BUILDKIT=1 docker build \
    --file docker/Dockerfile.backend \
    --tag "${BACKEND_IMAGE}" \
    --cache-from "${REGISTRY:+$REGISTRY/}nexushr-backend:latest" \
    . 2>&1 | tee -a "$DEPLOY_LOG" || die "Backend build failed"
  log_ok "Backend image built: ${BACKEND_IMAGE}"

  DOCKER_BUILDKIT=1 docker build \
    --file docker/Dockerfile.frontend \
    --tag "${FRONTEND_IMAGE}" \
    --cache-from "${REGISTRY:+$REGISTRY/}nexushr-frontend:latest" \
    . 2>&1 | tee -a "$DEPLOY_LOG" || die "Frontend build failed"
  log_ok "Frontend image built: ${FRONTEND_IMAGE}"

  if [ -n "$REGISTRY" ]; then
    log_info "Pushing images to registry..."
    docker push "${BACKEND_IMAGE}" 2>&1 | tee -a "$DEPLOY_LOG"
    docker push "${FRONTEND_IMAGE}" 2>&1 | tee -a "$DEPLOY_LOG"
    log_ok "Images pushed to registry"
  fi
fi

export BACKEND_IMAGE FRONTEND_IMAGE

if [ "$SKIP_MIGRATE" = false ]; then
  log_info "Running database migrations..."
  docker compose -f "$COMPOSE_FILE" run --rm backend \
    npx prisma migrate deploy 2>&1 | tee -a "$DEPLOY_LOG" || die "Migration failed"
  log_ok "Database migrations complete"
fi

log_info "Starting services..."
docker compose -f "$COMPOSE_FILE" up -d --remove-orphans 2>&1 | tee -a "$DEPLOY_LOG" || die "Failed to start services"
log_ok "Services started"

log_info "Waiting for health checks..."
sleep 15

HEALTH_ENDPOINT="http://localhost/health"
for i in {1..12}; do
  if curl -sf "$HEALTH_ENDPOINT" > /dev/null 2>&1; then
    log_ok "Health check passed"
    break
  fi
  if [ "$i" -eq 12 ]; then
    log_error "Health check failed after 60 seconds."
    log_error "Initiating rollback..."
    docker compose -f "$COMPOSE_FILE" logs --tail=50 backend frontend nginx 2>&1 | tee -a "$DEPLOY_LOG"
    exit 1
  fi
  log_info "Waiting... ($i/12)"
  sleep 5
done

if [ "$SKIP_TESTS" = false ]; then
  log_info "Running smoke tests..."

  SMOKE_TESTS=(
    "GET /health => 200"
    "GET /api/v1 => 200"
    "GET / => 200"
  )

  BASE_URL="http://localhost"
  all_passed=true

  for test in "${SMOKE_TESTS[@]}"; do
    method="${test%% *}"
    path_and_code="${test#* }"
    path="${path_and_code%% =>*}"
    expected_code="${path_and_code#*=> }"

    status=$(curl -s -o /dev/null -w "%{http_code}" -X "$method" "${BASE_URL}${path}")
    if [ "$status" = "$expected_code" ]; then
      log_ok "${method} ${path} => ${status}"
    else
      log_error "${method} ${path} => ${status} (expected ${expected_code})"
      all_passed=false
    fi
  done

  if [ "$all_passed" = true ]; then
    log_ok "All smoke tests passed"
  else
    log_error "Some smoke tests failed"
    exit 1
  fi
fi

echo "$GIT_SHA" > ".${ENVIRONMENT}-previous-tag"
log_ok "Deployment to ${ENVIRONMENT} completed successfully!"
log_info "Deployment log: ${DEPLOY_LOG}"

if [ "$ENVIRONMENT" = "production" ]; then
  log_warn "Don't forget to update DNS and verify SSL certificates if this is a fresh deployment."
fi
