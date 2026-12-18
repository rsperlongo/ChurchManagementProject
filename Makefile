SHELL := /bin/bash

.PHONY: help up down restart logs status clean backup restore db-shell redis-shell ps build

# Variables
DOCKER_COMPOSE = docker compose
PROJECT_NAME = church-management

# Colors for output
YELLOW = \033[1;33m
GREEN = \033[1;32m
RED = \033[1;31m
NC = \033[0m # No Color

##@ General

help: ## Display this help message
	@echo "$(GREEN)Church Management System - Makefile Commands$(NC)"
	@echo ""
	@awk 'BEGIN {FS = ":.*##"; printf "Usage:\n  make $(YELLOW)<target>$(NC)\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  $(YELLOW)%-15s$(NC) %s\n", $$1, $$2 } /^##@/ { printf "\n$(GREEN)%s$(NC)\n", substr($$0, 5) } ' $(MAKEFILE_LIST)

##@ Docker Services

up: ## Start all services
	@echo "$(GREEN)Starting all services...$(NC)"
	$(DOCKER_COMPOSE) up -d
	@echo "$(GREEN)Services started successfully!$(NC)"
	@make status

down: ## Stop all services
	@echo "$(YELLOW)Stopping all services...$(NC)"
	$(DOCKER_COMPOSE) down
	@echo "$(GREEN)Services stopped successfully!$(NC)"

restart: ## Restart all services
	@echo "$(YELLOW)Restarting all services...$(NC)"
	$(DOCKER_COMPOSE) restart
	@echo "$(GREEN)Services restarted successfully!$(NC)"

build: ## Build or rebuild services
	@echo "$(YELLOW)Building services...$(NC)"
	$(DOCKER_COMPOSE) build --no-cache
	@echo "$(GREEN)Build completed!$(NC)"

ps: ## List running containers
	@$(DOCKER_COMPOSE) ps

status: ## Check status of all services
	@echo "$(GREEN)Service Status:$(NC)"
	@$(DOCKER_COMPOSE) ps
	@echo ""
	@echo "$(GREEN)Available Services:$(NC)"
	@echo "  - PostgreSQL: localhost:5432"
	@echo "  - Redis: localhost:6379"
	@echo "  - Grafana: http://localhost:3001 (credentials from .env)"
	@echo "  - Prometheus: http://localhost:9090"
	@echo "  - Adminer: http://localhost:8081"

##@ Logs

logs: ## Show logs (all services)
	$(DOCKER_COMPOSE) logs -f

logs-postgres: ## Show PostgreSQL logs
	$(DOCKER_COMPOSE) logs -f postgres

logs-redis: ## Show Redis logs
	$(DOCKER_COMPOSE) logs -f redis

logs-grafana: ## Show Grafana logs
	$(DOCKER_COMPOSE) logs -f grafana

logs-prometheus: ## Show Prometheus logs
	$(DOCKER_COMPOSE) logs -f prometheus

##@ Database

db-shell: ## Access PostgreSQL shell
	@echo "$(GREEN)Connecting to PostgreSQL...$(NC)"
	$(DOCKER_COMPOSE) exec postgres sh -ec 'PGPASSWORD="$$POSTGRES_PASSWORD" psql -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"'

db-create: ## Create database (if not exists)
	$(DOCKER_COMPOSE) exec postgres sh -ec 'PGPASSWORD="$$POSTGRES_PASSWORD" createdb -U "$$POSTGRES_USER" "$$POSTGRES_DB"' || true

db-drop: ## Drop database (DANGEROUS!)
	@echo "$(RED)⚠️  WARNING: This will delete all data!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		$(DOCKER_COMPOSE) exec postgres sh -ec 'PGPASSWORD="$$POSTGRES_PASSWORD" dropdb -U "$$POSTGRES_USER" "$$POSTGRES_DB"'; \
		echo "$(GREEN)Database dropped!$(NC)"; \
	else \
		echo "$(YELLOW)Operation cancelled.$(NC)"; \
	fi

backup: ## Backup PostgreSQL database
	@bash scripts/backup.sh

restore: ## Restore an encrypted PostgreSQL backup
	@if [ -z "$(BACKUP_FILE)" ] || [ -z "$(AGE_IDENTITY_FILE)" ]; then \
		echo "$(RED)Error: specify BACKUP_FILE and AGE_IDENTITY_FILE$(NC)"; \
		echo "Usage: make restore BACKUP_FILE=./backups/postgres.dump.age AGE_IDENTITY_FILE=$(HOME)/.config/age/keys.txt"; \
		exit 1; \
	fi
	@echo "$(YELLOW)Restoring encrypted database backup...$(NC)"
	@set -o pipefail; age --decrypt --identity "$(AGE_IDENTITY_FILE)" "$(BACKUP_FILE)" | $(DOCKER_COMPOSE) exec -T postgres sh -ec 'PGPASSWORD="$$POSTGRES_PASSWORD" pg_restore --clean --if-exists --no-owner --no-acl -U "$$POSTGRES_USER" -d "$$POSTGRES_DB" -'
	@echo "$(GREEN)Database restored successfully!$(NC)"

##@ Redis

redis-shell: ## Access Redis CLI
	@echo "$(GREEN)Connecting to Redis...$(NC)"
	$(DOCKER_COMPOSE) exec redis sh -ec 'REDISCLI_AUTH="$$REDIS_PASSWORD" redis-cli'

redis-flush: ## Flush all Redis data (DANGEROUS!)
	@echo "$(RED)⚠️  WARNING: This will delete all cached data!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		$(DOCKER_COMPOSE) exec redis sh -ec 'REDISCLI_AUTH="$$REDIS_PASSWORD" redis-cli FLUSHALL'; \
		echo "$(GREEN)Redis flushed!$(NC)"; \
	else \
		echo "$(YELLOW)Operation cancelled.$(NC)"; \
	fi

##@ Monitoring

grafana-open: ## Open Grafana in browser
	@echo "$(GREEN)Opening Grafana...$(NC)"
	@open http://localhost:3001 || xdg-open http://localhost:3001 || echo "Please open http://localhost:3001 in your browser"

prometheus-open: ## Open Prometheus in browser
	@echo "$(GREEN)Opening Prometheus...$(NC)"
	@open http://localhost:9090 || xdg-open http://localhost:9090 || echo "Please open http://localhost:9090 in your browser"

adminer-open: ## Open Adminer in browser
	@echo "$(GREEN)Opening Adminer...$(NC)"
	@open http://localhost:8081 || xdg-open http://localhost:8081 || echo "Please open http://localhost:8081 in your browser"

##@ Cleanup

clean: ## Remove all containers, volumes and networks (DANGEROUS!)
	@echo "$(RED)⚠️  WARNING: This will delete ALL data including volumes!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		$(DOCKER_COMPOSE) down -v --remove-orphans; \
		echo "$(GREEN)All containers, volumes and networks removed!$(NC)"; \
	else \
		echo "$(YELLOW)Operation cancelled.$(NC)"; \
	fi

clean-logs: ## Remove all log files
	@echo "$(YELLOW)Removing log files...$(NC)"
	@rm -rf ./logs/*
	@echo "$(GREEN)Log files removed!$(NC)"

prune: ## Remove unused Docker resources
	@echo "$(YELLOW)Pruning Docker system...$(NC)"
	docker system prune -f
	@echo "$(GREEN)Docker system pruned!$(NC)"

##@ Development

dev: ## Start development environment
	@echo "$(GREEN)Starting development environment...$(NC)"
	@make up
	@echo ""
	@echo "$(GREEN)Development environment ready!$(NC)"
	@echo "Services available at:"
	@echo "  - Database: localhost:5432"
	@echo "  - Redis: localhost:6379"
	@echo "  - Grafana: http://localhost:3001"
	@echo "  - Prometheus: http://localhost:9090"
	@echo "  - Adminer: http://localhost:8081"

test: ## Run tests (placeholder)
	@echo "$(YELLOW)Running tests...$(NC)"
	@echo "$(RED)No tests configured yet$(NC)"

lint: ## Run linting (placeholder)
	@echo "$(YELLOW)Running linter...$(NC)"
	@echo "$(RED)No linter configured yet$(NC)"

##@ Information

info: ## Show system information
	@echo "$(GREEN)System Information:$(NC)"
	@echo "Docker version:"
	@docker --version
	@echo ""
	@echo "Docker Compose version:"
	@docker compose version
	@echo ""
	@echo "Project: $(PROJECT_NAME)"
	@echo ""
	@echo "Running containers:"
	@$(DOCKER_COMPOSE) ps

env: ## Show environment variables (without sensitive data)
	@echo "$(GREEN)Environment Configuration:$(NC)"
	@if [ -f .env ]; then echo ".env exists; values are intentionally not displayed"; else echo "No .env file found"; fi
