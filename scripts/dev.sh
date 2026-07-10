#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
# NexusHR AI — Development Startup Script
# ═══════════════════════════════════════════════════════════════
# Starts all required infrastructure and applications for local
# development with a single command.
# ═══════════════════════════════════════════════════════════════

set -euo pipefail

# ─── Colors ──────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# ─── Utilities ────────────────────────────────────────────────
log_info()  { echo -e "${BLUE}[INFO]${NC}  $*"; }
log_ok()    { echo -e "${GREEN}[OK]${NC}    $*"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }
log_error() { echo -e "${RED}[ERROR]${NC} $*"; }

# ─── Pre-flight Checks ────────────────────────────────────────
check_dependency() {
  if ! command -v "$1" &> /dev/null; then
    log_error "$1 is not installed. Please install it first."
    exit 1
  fi
  log_ok "$1 found: $(command -v "$1")"
}

check_dependency "node"
check_dependency "npm"
check_dependency "docker"
check_dependency "docker compose"

# ─── Node version check ────────────────────────────────────────
NODE_VERSION=$(node -v | sed 's/v//' | cut -d. -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
  log_error "Node.js >= 20 is required. Found: $(node -v)"
  exit 1
fi
log_ok "Node.js version: $(node -v)"

# ─── Environment ──────────────────────────────────────────────
if [ ! -f .env ]; then
  log_warn "No .env file found. Copying from .env.example..."
  cp .env.example .env
  log_warn "Please review .env and update the values before proceeding."
  log_warn "Continuing with default values..."
fi

# ─── Install Dependencies ──────────────────────────────────────
if [ ! -d "node_modules" ]; then
  log_info "Installing dependencies..."
  npm install
  log_ok "Dependencies installed."
else
  log_info "Dependencies already installed."
fi

# ─── Start Docker Infrastructure ───────────────────────────────
log_info "Starting Docker services (PostgreSQL, Redis)..."
docker compose up -d postgres redis
log_ok "Docker services started."

# ─── Wait for PostgreSQL ───────────────────────────────────────
log_info "Waiting for PostgreSQL to be ready..."
timeout=30
elapsed=0
until docker compose exec -T postgres pg_isready -U nexushr &> /dev/null; do
  if [ "$elapsed" -ge "$timeout" ]; then
    log_error "PostgreSQL did not become ready within ${timeout}s."
    exit 1
  fi
  sleep 1
  elapsed=$((elapsed + 1))
done
log_ok "PostgreSQL is ready."

# ─── Wait for Redis ────────────────────────────────────────────
log_info "Waiting for Redis to be ready..."
timeout=30
elapsed=0
until docker compose exec -T redis redis-cli ping &> /dev/null; do
  if [ "$elapsed" -ge "$timeout" ]; then
    log_error "Redis did not become ready within ${timeout}s."
    exit 1
  fi
  sleep 1
  elapsed=$((elapsed + 1))
done
log_ok "Redis is ready."

# ─── Database Migrations ───────────────────────────────────────
log_info "Running database migrations..."
npm run db:migrate -w apps/backend 2>/dev/null && log_ok "Migrations applied." || log_warn "Migrations skipped (backend may not be set up yet)."

# ─── Start Development Servers ─────────────────────────────────
log_info "Starting all applications in development mode..."
log_info "Press Ctrl+C to stop all services."
echo ""
echo -e "${CYAN}═══════════════════════════════════════════════════════════════${NC}"
echo -e "${CYAN}  NexusHR AI — Development Environment${NC}"
echo -e "${CYAN}  Frontend: http://localhost:3000${NC}"
echo -e "${CYAN}  Backend:  http://localhost:3001${NC}"
echo -e "${CYAN}  Docs:     http://localhost:3002${NC}"
echo -e "${CYAN}═══════════════════════════════════════════════════════════════${NC}"
echo ""

npm run dev
