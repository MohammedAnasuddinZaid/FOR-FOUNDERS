#!/usr/bin/env bash
set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_error() { echo -e "${RED}[ERROR]${NC} $*"; }
log_ok()    { echo -e "${GREEN}[OK]${NC}    $*"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }

BASE_URL="${HEALTH_CHECK_URL:-http://localhost}"
TIMEOUT="${HEALTH_CHECK_TIMEOUT:-30}"
INTERVAL="${HEALTH_CHECK_INTERVAL:-5}"
SERVICES=("" "api/v1" "health")
SERVICE_NAMES=("Frontend" "API" "Health")

check_service() {
  local url="$1"
  local name="$2"
  local status

  status=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "$url" 2>/dev/null || echo "000")

  case "$status" in
    200|301|302)
      log_ok "${name}: ${url} => ${status}"
      return 0
      ;;
    000)
      log_error "${name}: ${url} => Connection failed"
      return 1
      ;;
    *)
      log_warn "${name}: ${url} => ${status}"
      return 1
      ;;
  esac
}

check_dependencies() {
  if ! command -v curl &>/dev/null; then
    log_error "curl is required but not installed."
    exit 1
  fi
}

check_all() {
  local all_ok=true

  echo "────────────────────────────────────────────"
  echo " NexusHR Health Check"
  echo " Base URL: ${BASE_URL}"
  echo " Timestamp: $(date -u '+%Y-%m-%dT%H:%M:%SZ')"
  echo "────────────────────────────────────────────"

  for i in "${!SERVICES[@]}"; do
    local path="${SERVICES[$i]}"
    local name="${SERVICE_NAMES[$i]}"
    local url="${BASE_URL}/${path}"

    if ! check_service "$url" "$name"; then
      all_ok=false
    fi
  done

  if command -v docker &>/dev/null; then
    echo "── Container Status ────────────────────────"
    docker ps --filter "name=nexushr" --format "{{.Names}}\t{{.Status}}" 2>/dev/null || true
  fi

  echo "────────────────────────────────────────────"

  if [ "$all_ok" = true ]; then
    echo " Status: HEALTHY"
    return 0
  else
    echo " Status: DEGRADED"
    return 1
  fi
}

main() {
  check_dependencies

  if [ "${1:-}" = "--watch" ]; then
    log_warn "Watching health checks every ${INTERVAL}s (timeout: ${TIMEOUT}s)..."
    local elapsed=0
    while [ "$elapsed" -lt "$TIMEOUT" ]; do
      if check_all; then
        log_ok "All services healthy"
        exit 0
      fi
      sleep "$INTERVAL"
      elapsed=$((elapsed + INTERVAL))
    done
    log_error "Health check timed out after ${TIMEOUT}s"
    exit 1
  else
    check_all
    exit $?
  fi
}

main "$@"
