#!/bin/bash
# Rollback script for production deployments
# Usage: ./rollback.sh <environment> [version]

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

ENVIRONMENT=${1:-production}
VERSION=${2:-}

echo -e "${YELLOW}=== NetaWin Rollback Script ===${NC}"
echo -e "${YELLOW}Environment: ${ENVIRONMENT}${NC}"
echo ""

# Validation
if [[ ! "$ENVIRONMENT" =~ ^(development|staging|production)$ ]]; then
    echo -e "${RED}Error: Invalid environment. Use: development, staging, production${NC}"
    exit 1
fi

# Confirmation
if [ "$ENVIRONMENT" = "production" ]; then
    echo -e "${RED}WARNING: You are about to rollback PRODUCTION${NC}"
    echo -e "${RED}This action may cause service interruption${NC}"
    echo ""
    read -p "Type 'ROLLBACK' to confirm: " confirm
    
    if [ "$confirm" != "ROLLBACK" ]; then
        echo -e "${YELLOW}Rollback cancelled${NC}"
        exit 0
    fi
fi

# ====== Get previous version ======
get_previous_version() {
    echo -e "${BLUE}Getting previous version...${NC}"
    
    # Get commit history
    PREVIOUS_VERSION=$(git describe --tags --abbrev=0 2>/dev/null || echo "HEAD~1")
    
    if [ -z "$PREVIOUS_VERSION" ]; then
        PREVIOUS_VERSION="HEAD~1"
    fi
    
    echo -e "${BLUE}Previous version: ${PREVIOUS_VERSION}${NC}"
}

# ====== Restore database from backup ======
restore_database() {
    echo ""
    echo -e "${BLUE}--- Restoring Database ---${NC}"
    
    local backup_file="${3:-./backups/backup_${ENVIRONMENT}_latest.sql.gz}"
    
    if [ ! -f "$backup_file" ]; then
        echo -e "${YELLOW}Warning: Backup file not found at ${backup_file}${NC}"
        echo -e "${YELLOW}Skipping database restore${NC}"
        return
    fi
    
    echo -e "${BLUE}Restoring database from: ${backup_file}${NC}"
    
    # Get database credentials
    DB_HOST=${DB_HOST:-localhost}
    DB_PORT=${DB_PORT:-5432}
    DB_NAME=${DB_NAME:-netawin_prod}
    DB_USER=${DB_USER:-netawin_user}
    DB_PASSWORD=${DB_PASSWORD:-}
    
    if [ -z "$DB_PASSWORD" ]; then
        echo -e "${RED}Error: DB_PASSWORD not set${NC}"
        exit 1
    fi
    
    # Create backup of current database before restore
    echo -e "${BLUE}Creating backup of current database...${NC}"
    PGPASSWORD="$DB_PASSWORD" pg_dump \
        --host="$DB_HOST" \
        --port="$DB_PORT" \
        --username="$DB_USER" \
        --database="$DB_NAME" \
        | gzip > "./backups/backup_before_rollback_$(date +%s).sql.gz"
    
    echo -e "${GREEN}✓ Current database backed up${NC}"
    
    # Restore from backup
    echo -e "${BLUE}Restoring database...${NC}"
    gunzip -c "$backup_file" | PGPASSWORD="$DB_PASSWORD" psql \
        --host="$DB_HOST" \
        --port="$DB_PORT" \
        --username="$DB_USER" \
        --database="$DB_NAME"
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ Database restored successfully${NC}"
    else
        echo -e "${RED}Error: Database restore failed${NC}"
        exit 1
    fi
}

# ====== Rollback application ======
rollback_application() {
    echo ""
    echo -e "${BLUE}--- Rolling Back Application ---${NC}"
    
    # Get deploy host from environment
    local deploy_host="${DEPLOY_HOST:-}"
    local deploy_user="${DEPLOY_USER:-deploy}"
    
    if [ -z "$deploy_host" ]; then
        echo -e "${YELLOW}Warning: DEPLOY_HOST not set, cannot rollback remote deployment${NC}"
        return
    fi
    
    # Setup SSH key
    if [ -n "${DEPLOY_KEY:-}" ]; then
        mkdir -p ~/.ssh
        echo "$DEPLOY_KEY" > ~/.ssh/deploy_key
        chmod 600 ~/.ssh/deploy_key
    fi
    
    local ssh_opts="-o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -i ~/.ssh/deploy_key"
    
    echo -e "${BLUE}Connecting to: $deploy_user@$deploy_host${NC}"
    
    # Execute rollback on remote server
    ssh $ssh_opts "$deploy_user@$deploy_host" << 'EOF'
        set -euo pipefail
        cd /home/deploy/netawin
        
        echo "Stopping services..."
        docker-compose -f docker-compose.$ENVIRONMENT.yml down
        
        echo "Pulling previous version..."
        git fetch origin
        git reset --hard $PREVIOUS_VERSION
        
        echo "Pulling Docker images..."
        docker-compose -f docker-compose.$ENVIRONMENT.yml pull
        
        echo "Starting services..."
        docker-compose -f docker-compose.$ENVIRONMENT.yml up -d
        
        echo "Rollback complete"
EOF
    
    echo -e "${GREEN}✓ Application rollback complete${NC}"
}

# ====== Health check after rollback ======
health_check_after_rollback() {
    echo ""
    echo -e "${BLUE}--- Health Checks ---${NC}"
    
    local backend_url="http://localhost:3001/health"
    local frontend_url="http://localhost:8080/health"
    
    if [ "$ENVIRONMENT" = "production" ]; then
        backend_url="https://api.netawin.com/health"
        frontend_url="https://netawin.com/health"
    elif [ "$ENVIRONMENT" = "staging" ]; then
        backend_url="https://staging-api.netawin.com/health"
        frontend_url="https://staging.netawin.com/health"
    fi
    
    # Wait for services to start
    echo -e "${BLUE}Waiting for services to start...${NC}"
    sleep 10
    
    # Check backend
    echo -e "${BLUE}Checking backend health...${NC}"
    for i in {1..10}; do
        if curl -f -s "$backend_url" > /dev/null 2>&1; then
            echo -e "${GREEN}✓ Backend is healthy${NC}"
            break
        fi
        
        if [ $i -eq 10 ]; then
            echo -e "${RED}Error: Backend is not responding${NC}"
            exit 1
        fi
        
        echo "Attempt $i/10: Retrying..."
        sleep 5
    done
    
    # Check frontend
    echo -e "${BLUE}Checking frontend health...${NC}"
    for i in {1..10}; do
        if curl -f -s "$frontend_url" > /dev/null 2>&1; then
            echo -e "${GREEN}✓ Frontend is healthy${NC}"
            break
        fi
        
        if [ $i -eq 10 ]; then
            echo -e "${RED}Error: Frontend is not responding${NC}"
            exit 1
        fi
        
        echo "Attempt $i/10: Retrying..."
        sleep 5
    done
}

# ====== Notification ======
send_notification() {
    echo ""
    echo -e "${BLUE}--- Sending Notifications ---${NC}"
    
    if [ -n "${SLACK_WEBHOOK_URL:-}" ]; then
        echo -e "${BLUE}Sending Slack notification...${NC}"
        curl -X POST "${SLACK_WEBHOOK_URL}" \
            -H 'Content-Type: application/json' \
            -d '{
              "text": "🔄 Rollback Completed",
              "blocks": [
                {
                  "type": "section",
                  "text": {
                    "type": "mrkdwn",
                    "text": "*🔄 Rollback Completed*\n*Environment*: '"${ENVIRONMENT}"'\n*Status*: ✅ Services restored"
                  }
                }
              ]
            }' || echo -e "${YELLOW}Warning: Could not send Slack notification${NC}"
    fi
}

# ====== Main execution ======
main() {
    get_previous_version
    restore_database
    rollback_application
    health_check_after_rollback
    send_notification
    
    echo ""
    echo -e "${GREEN}=== Rollback Complete ===${NC}"
    echo -e "${GREEN}Environment has been rolled back to: ${PREVIOUS_VERSION}${NC}"
}

# Run main function
main
