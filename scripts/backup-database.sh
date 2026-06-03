#!/bin/bash
# Database backup script for production
# Creates a backup of the production database

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

ENVIRONMENT=${1:-production}
BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="backup_${ENVIRONMENT}_${TIMESTAMP}.sql.gz"

# Create backup directory
mkdir -p "$BACKUP_DIR"

echo -e "${BLUE}=== Database Backup ===${NC}"
echo -e "${BLUE}Environment: ${ENVIRONMENT}${NC}"
echo -e "${BLUE}Backup file: ${BACKUP_DIR}/${BACKUP_FILE}${NC}"
echo ""

# Get database credentials from environment
DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-5432}
DB_NAME=${DB_NAME:-netawin_prod}
DB_USER=${DB_USER:-netawin_user}
DB_PASSWORD=${DB_PASSWORD:-}

# Validate credentials
if [ -z "$DB_PASSWORD" ]; then
    echo -e "${RED}Error: DB_PASSWORD not set${NC}"
    exit 1
fi

echo -e "${BLUE}Connecting to database: $DB_HOST:$DB_PORT/$DB_NAME${NC}"

# Create backup
PGPASSWORD="$DB_PASSWORD" pg_dump \
    --host="$DB_HOST" \
    --port="$DB_PORT" \
    --username="$DB_USER" \
    --database="$DB_NAME" \
    --verbose \
    --no-password \
    | gzip > "${BACKUP_DIR}/${BACKUP_FILE}"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Database backup created successfully${NC}"
    ls -lh "${BACKUP_DIR}/${BACKUP_FILE}"
else
    echo -e "${RED}Error: Backup failed${NC}"
    exit 1
fi

# Create latest symlink
ln -sf "$BACKUP_FILE" "${BACKUP_DIR}/backup_${ENVIRONMENT}_latest.sql.gz"

echo -e "${GREEN}=== Backup Complete ===${NC}"
