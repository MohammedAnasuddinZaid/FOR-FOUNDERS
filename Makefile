# ═══════════════════════════════════════════════════════════════
# NexusHR AI — Makefile
# ═══════════════════════════════════════════════════════════════
# Quick reference for common commands.
# ═══════════════════════════════════════════════════════════════

SHELL := /bin/bash
.NOTPARALLEL:

.PHONY: help install dev build lint test typecheck format clean \
        reset ci docker-up docker-down docker-logs db-migrate \
        db-studio db-seed setup

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
	| sort \
	| awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# ─── Lifecycle ──────────────────────────────────────────────────

install: ## Install all dependencies
	npm install

dev: ## Start all applications in development mode
	npm run dev

build: ## Build all packages and applications
	npm run build

lint: ## Run ESLint across the entire monorepo
	npm run lint

test: ## Run all tests
	npm run test

typecheck: ## Run TypeScript type checking
	npm run typecheck

format: ## Format all files with Prettier
	npm run format

format-check: ## Check formatting without changes
	npm run format:check

clean: ## Remove all build artifacts and node_modules
	npm run clean

reset: ## Full clean reinstall
	npm run reset

ci: ## Full CI pipeline (install, build, lint, typecheck, test)
	npm run ci

# ─── Docker ─────────────────────────────────────────────────────

docker-up: ## Start all Docker services
	docker compose up -d

docker-down: ## Stop all Docker services
	docker compose down

docker-down-volumes: ## Stop and remove volumes
	docker compose down -v

docker-logs: ## Tail logs from all services
	docker compose logs -f

docker-logs-postgres: ## Tail PostgreSQL logs
	docker compose logs -f postgres

docker-logs-redis: ## Tail Redis logs
	docker compose logs -f redis

docker-tools: ## Start tooling containers (Adminer, Redis Commander, MinIO, Mailpit)
	docker compose --profile tools up -d

# ─── Database ───────────────────────────────────────────────────

db-migrate: ## Run database migrations
	npm run db:migrate -w apps/backend

db-studio: ## Open Prisma Studio
	npm run db:studio -w apps/backend

db-seed: ## Seed the database with development data
	npm run db:seed -w apps/backend

db-reset: ## Reset database (drop, migrate, seed)
	npm run db:reset -w apps/backend

# ─── Setup ──────────────────────────────────────────────────────

setup: install docker-up db-migrate db-seed ## Full project setup
	@echo "✓ NexusHR AI is ready! Run 'make dev' to start."
