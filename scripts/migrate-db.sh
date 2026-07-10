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
}

check_dependency "npx"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
BACKEND_DIR="$PROJECT_ROOT/apps/backend"
ENV_FILE="${1:-$PROJECT_ROOT/.env}"

load_env() {
  if [ -f "$ENV_FILE" ]; then
    set -a
    source "$ENV_FILE"
    set +a
    log_ok "Loaded environment from $ENV_FILE"
  else
    log_error "Environment file not found: $ENV_FILE"
    log_error "Copy .env.example to .env and configure: cp .env.example .env"
    exit 1
  fi
}

show_usage() {
  echo "Usage: $0 [env-file] {migrate|generate|push|reset|studio|status}"
  echo ""
  echo "Commands:"
  echo "  migrate    Run pending migrations (deploy)"
  echo "  generate   Generate Prisma client"
  echo "  push       Push schema to database (dev)"
  echo "  reset      Reset database (drop all and re-migrate)"
  echo "  studio     Open Prisma Studio"
  echo "  status     Show migration status"
  echo ""
  echo "Examples:"
  echo "  $0 .env.production migrate"
  echo "  $0 .env.development generate"
  exit 1
}

load_env

COMMAND="${2:-migrate}"

cd "$BACKEND_DIR"

case "$COMMAND" in
  migrate)
    log_info "Running database migrations..."
    npx prisma migrate deploy
    log_ok "Migrations applied successfully"
    ;;
  generate)
    log_info "Generating Prisma client..."
    npx prisma generate
    log_ok "Prisma client generated"
    ;;
  push)
    log_info "Pushing schema to database..."
    npx prisma db push
    log_ok "Schema pushed successfully"
    ;;
  reset)
    log_warn "RESETTING DATABASE! This will DROP all data."
    read -rp "Are you sure? Type 'yes' to confirm: " CONFIRM
    if [ "$CONFIRM" != "yes" ]; then
      log_info "Reset cancelled."
      exit 0
    fi
    log_info "Resetting database..."
    npx prisma migrate reset --force
    log_ok "Database reset complete"
    ;;
  studio)
    log_info "Starting Prisma Studio..."
    npx prisma studio
    ;;
  status)
    log_info "Migration status:"
    npx prisma migrate status
    ;;
  *)
    show_usage
    ;;
esac

log_ok "Done."
