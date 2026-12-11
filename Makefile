.PHONY: help up down restart logs status clean backup restore db-shell redis-shell ps build

# Variables
DOCKER_COMPOSE = docker-compose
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
	@echo "  - Grafana: http://localhost:3001 (admin/admin123)"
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
	$(DOCKER_COMPOSE) exec postgres psql -U church_admin -d church_management

db-create: ## Create database (if not exists)
	$(DOCKER_COMPOSE) exec postgres createdb -U church_admin church_management || true

db-drop: ## Drop database (DANGEROUS!)
	@echo "$(RED)⚠️  WARNING: This will delete all data!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		$(DOCKER_COMPOSE) exec postgres dropdb -U church_admin church_management; \
		echo "$(GREEN)Database dropped!$(NC)"; \
	else \
		echo "$(YELLOW)Operation cancelled.$(NC)"; \
	fi

backup: ## Backup PostgreSQL database
	@echo "$(GREEN)Creating database backup...$(NC)"
	@mkdir -p ./backups
	@$(DOCKER_COMPOSE) exec -T postgres pg_dump -U church_admin -d church_management > ./backups/backup_$$(date +%Y%m%d_%H%M%S).sql
	@echo "$(GREEN)Backup created in ./backups/$(NC)"

restore: ## Restore PostgreSQL database (use: make restore BACKUP_FILE=backup.sql)
	@if [ -z "$(BACKUP_FILE)" ]; then \
		echo "$(RED)Error: Please specify BACKUP_FILE$(NC)"; \
		echo "Usage: make restore BACKUP_FILE=./backups/backup.sql"; \
		exit 1; \
	fi
	@echo "$(YELLOW)Restoring database from $(BACKUP_FILE)...$(NC)"
	@cat $(BACKUP_FILE) | $(DOCKER_COMPOSE) exec -T postgres psql -U church_admin -d church_management
	@echo "$(GREEN)Database restored successfully!$(NC)"

##@ Redis

redis-shell: ## Access Redis CLI
	@echo "$(GREEN)Connecting to Redis...$(NC)"
	$(DOCKER_COMPOSE) exec redis redis-cli -a redis_secure_password_2024

redis-flush: ## Flush all Redis data (DANGEROUS!)
	@echo "$(RED)⚠️  WARNING: This will delete all cached data!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		$(DOCKER_COMPOSE) exec redis redis-cli -a redis_secure_password_2024 FLUSHALL; \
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
	@docker-compose --version
	@echo ""
	@echo "Project: $(PROJECT_NAME)"
	@echo ""
	@echo "Running containers:"
	@$(DOCKER_COMPOSE) ps

env: ## Show environment variables (without sensitive data)
	@echo "$(GREEN)Environment Configuration:$(NC)"
	@grep -v "PASSWORD\|SECRET\|KEY" .env || echo "No .env file found"
