#!/bin/bash

# ============================================
# Church Management System - Backup Script
# ============================================
# This script creates backups of PostgreSQL, Redis, and uploaded files
# Usage: ./scripts/backup.sh

set -e

# Configuration
BACKUP_DIR="./backups"
UPLOAD_DIR="./uploads"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=30

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR:${NC} $1"
}

warning() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARNING:${NC} $1"
}

# Check if docker-compose is running
check_services() {
    log "Checking if services are running..."
    if ! docker-compose ps | grep -q "Up"; then
        error "Services are not running. Please start them with 'make up' or 'docker-compose up -d'"
        exit 1
    fi
}

# Create backup directory
mkdir -p "$BACKUP_DIR"

echo "========================================"
echo "  Church Management System - Backup"
echo "========================================"
log "Starting backup process..."

# Check services
check_services

# 1. Backup PostgreSQL
log "Backing up PostgreSQL database..."
if docker-compose exec -T postgres pg_dump -U church_admin -d church_management | \
   gzip > "$BACKUP_DIR/postgres_$DATE.sql.gz"; then
    log "✓ PostgreSQL backup completed: postgres_$DATE.sql.gz"
    POSTGRES_SIZE=$(du -h "$BACKUP_DIR/postgres_$DATE.sql.gz" | cut -f1)
    log "  Size: $POSTGRES_SIZE"
else
    error "PostgreSQL backup failed!"
    exit 1
fi

# 2. Backup Redis (if data is important)
log "Backing up Redis cache..."
if docker-compose exec redis redis-cli -a redis_secure_password_2024 BGSAVE > /dev/null 2>&1; then
    sleep 2  # Wait for background save to complete
    if docker-compose exec redis cat /data/dump.rdb > "$BACKUP_DIR/redis_$DATE.rdb" 2>/dev/null; then
        log "✓ Redis backup completed: redis_$DATE.rdb"
        REDIS_SIZE=$(du -h "$BACKUP_DIR/redis_$DATE.rdb" | cut -f1)
        log "  Size: $REDIS_SIZE"
    else
        warning "Redis backup failed (non-critical)"
    fi
else
    warning "Redis BGSAVE failed (non-critical)"
fi

# 3. Backup uploads
log "Backing up uploaded files..."
if [ -d "$UPLOAD_DIR" ] && [ "$(ls -A $UPLOAD_DIR 2>/dev/null)" ]; then
    if tar -czf "$BACKUP_DIR/uploads_$DATE.tar.gz" "$UPLOAD_DIR" 2>/dev/null; then
        log "✓ Uploads backup completed: uploads_$DATE.tar.gz"
        UPLOADS_SIZE=$(du -h "$BACKUP_DIR/uploads_$DATE.tar.gz" | cut -f1)
        log "  Size: $UPLOADS_SIZE"
    else
        warning "Uploads backup failed (non-critical)"
    fi
else
    log "No uploads to backup (directory empty or doesn't exist)"
fi

# 4. Clean old backups
log "Cleaning old backups (older than $RETENTION_DAYS days)..."
DELETED_COUNT=0

find "$BACKUP_DIR" -name "*.sql.gz" -mtime +$RETENTION_DAYS -type f -delete 2>/dev/null && DELETED_COUNT=$((DELETED_COUNT+1)) || true
find "$BACKUP_DIR" -name "*.rdb" -mtime +$RETENTION_DAYS -type f -delete 2>/dev/null && DELETED_COUNT=$((DELETED_COUNT+1)) || true
find "$BACKUP_DIR" -name "*.tar.gz" -mtime +$RETENTION_DAYS -type f -delete 2>/dev/null && DELETED_COUNT=$((DELETED_COUNT+1)) || true

if [ $DELETED_COUNT -gt 0 ]; then
    log "✓ Removed $DELETED_COUNT old backup file(s)"
else
    log "No old backups to remove"
fi

# 5. Verify backup integrity
log "Verifying backup integrity..."
BACKUP_VALID=true

# Check PostgreSQL backup
if [ ! -f "$BACKUP_DIR/postgres_$DATE.sql.gz" ]; then
    error "PostgreSQL backup file not found!"
    BACKUP_VALID=false
elif ! gunzip -t "$BACKUP_DIR/postgres_$DATE.sql.gz" 2>/dev/null; then
    error "PostgreSQL backup file is corrupted!"
    BACKUP_VALID=false
fi

# 6. Summary
echo "========================================"
if [ "$BACKUP_VALID" = true ]; then
    log "✓ Backup completed successfully!"
    
    echo ""
    echo "Backup Summary:"
    echo "---------------"
    ls -lh "$BACKUP_DIR"/*_$DATE.* 2>/dev/null || echo "No backup files created"
    
    echo ""
    echo "Total backup size:"
    du -sh "$BACKUP_DIR"
    
    echo ""
    echo "Backup retention: $RETENTION_DAYS days"
    echo "Number of backups: $(ls -1 $BACKUP_DIR/*.sql.gz 2>/dev/null | wc -l)"
else
    error "Backup completed with errors!"
    exit 1
fi

echo "========================================"
log "Backup process finished at $(date)"

exit 0
