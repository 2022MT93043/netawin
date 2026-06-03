#!/bin/bash
# Deploy script for NetaWin application
# Usage: ./deploy.sh <environment> <service> [version]
# Example: ./deploy.sh production backend v1.2.3

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
ENVIRONMENT=$1
SERVICE=$2
VERSION=${3:-latest}
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
REGISTRY="ghcr.io"
REPO_OWNER=$(git config --get remote.origin.url | sed 's/.*github.com[:/]\([^/]*\).*/\1/')
REPO_NAME=$(git config --get remote.origin.url | sed 's/.*github.com[:/].*\/\([^.]*\).*/\1/')

echo -e "${BLUE}=== NetaWin Deployment Script ===${NC}"
echo -e "${BLUE}Environment: ${ENVIRONMENT}${NC}"
echo -e "${BLUE}Service: ${SERVICE}${NC}"
echo -e "${BLUE}Version: ${VERSION}${NC}"
echo ""

# ====== Validation ======
if [[ ! "$ENVIRONMENT" =~ ^(development|staging|production)$ ]]; then
    echo -e "${RED}Error: Invalid environment. Use: development, staging, production${NC}"
    exit 1
fi

if [[ ! "$SERVICE" =~ ^(backend|frontend|all)$ ]]; then
    echo -e "${RED}Error: Invalid service. Use: backend, frontend, all${NC}"
    exit 1
fi

# ====== Load environment variables ======
if [ -f "$ROOT_DIR/.env.$ENVIRONMENT" ]; then
    set -a
    source "$ROOT_DIR/.env.$ENVIRONMENT"
    set +a
    echo -e "${GREEN}✓ Loaded environment variables from .env.$ENVIRONMENT${NC}"
else
    echo -e "${YELLOW}Warning: .env.$ENVIRONMENT not found${NC}"
fi

# ====== Check prerequisites ======
check_prerequisites() {
    local missing_tools=()
    
    if ! command -v docker &> /dev/null; then
        missing_tools+=("docker")
    fi
    
    if ! command -v git &> /dev/null; then
        missing_tools+=("git")
    fi
    
    if ! command -v ssh &> /dev/null; then
        missing_tools+=("ssh")
    fi
    
    if [ ${#missing_tools[@]} -gt 0 ]; then
        echo -e "${RED}Error: Missing required tools: ${missing_tools[*]}${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✓ All prerequisites met${NC}"
}

# ====== Deploy backend ======
deploy_backend() {
    echo ""
    echo -e "${BLUE}--- Deploying Backend ---${NC}"
    
    local image_tag="$REGISTRY/$REPO_OWNER/$REPO_NAME/backend:$VERSION"
    local image_latest="$REGISTRY/$REPO_OWNER/$REPO_NAME/backend:latest-$ENVIRONMENT"
    
    echo -e "${BLUE}Pulling image: $image_tag${NC}"
    docker pull "$image_tag" || docker pull "$image_latest"
    
    # Get deploy host and user from environment
    local deploy_host="${DEPLOY_HOST:-}"
    local deploy_user="${DEPLOY_USER:-deploy}"
    
    if [ -z "$deploy_host" ]; then
        echo -e "${YELLOW}Warning: DEPLOY_HOST not set, skipping remote deployment${NC}"
        return
    fi
    
    echo -e "${BLUE}Deploying to: $deploy_user@$deploy_host${NC}"
    
    # Create deploy key from DEPLOY_KEY environment variable
    if [ -n "${DEPLOY_KEY:-}" ]; then
        mkdir -p ~/.ssh
        echo "$DEPLOY_KEY" > ~/.ssh/deploy_key
        chmod 600 ~/.ssh/deploy_key
        echo -e "${GREEN}✓ Deploy key configured${NC}"
    fi
    
    # SSH options
    local ssh_opts="-o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -i ~/.ssh/deploy_key"
    
    # Deploy via SSH
    ssh $ssh_opts "$deploy_user@$deploy_host" << 'EOF'
        set -euo pipefail
        cd /home/deploy/netawin
        
        # Pull latest code
        git pull origin main
        
        # Pull Docker image
        docker pull $(cat docker-image-backend.txt)
        
        # Update docker-compose
        docker-compose -f docker-compose.$ENVIRONMENT.yml pull backend
        docker-compose -f docker-compose.$ENVIRONMENT.yml up -d backend
        
        # Run migrations
        docker-compose exec -T backend npm run db:migrate
        
        echo "Backend deployment complete"
EOF
    
    echo -e "${GREEN}✓ Backend deployment complete${NC}"
}

# ====== Deploy frontend ======
deploy_frontend() {
    echo ""
    echo -e "${BLUE}--- Deploying Frontend ---${NC}"
    
    local image_tag="$REGISTRY/$REPO_OWNER/$REPO_NAME/frontend:$VERSION"
    local image_latest="$REGISTRY/$REPO_OWNER/$REPO_NAME/frontend:latest-$ENVIRONMENT"
    
    echo -e "${BLUE}Pulling image: $image_tag${NC}"
    docker pull "$image_tag" || docker pull "$image_latest"
    
    # Get deploy host and user from environment
    local deploy_host="${DEPLOY_HOST:-}"
    local deploy_user="${DEPLOY_USER:-deploy}"
    
    if [ -z "$deploy_host" ]; then
        echo -e "${YELLOW}Warning: DEPLOY_HOST not set, skipping remote deployment${NC}"
        return
    fi
    
    echo -e "${BLUE}Deploying to: $deploy_user@$deploy_host${NC}"
    
    # Create deploy key
    if [ -n "${DEPLOY_KEY:-}" ]; then
        mkdir -p ~/.ssh
        echo "$DEPLOY_KEY" > ~/.ssh/deploy_key
        chmod 600 ~/.ssh/deploy_key
    fi
    
    local ssh_opts="-o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -i ~/.ssh/deploy_key"
    
    # Deploy via SSH
    ssh $ssh_opts "$deploy_user@$deploy_host" << 'EOF'
        set -euo pipefail
        cd /home/deploy/netawin
        
        # Pull latest code
        git pull origin main
        
        # Pull Docker image
        docker pull $(cat docker-image-frontend.txt)
        
        # Update docker-compose
        docker-compose -f docker-compose.$ENVIRONMENT.yml pull frontend
        docker-compose -f docker-compose.$ENVIRONMENT.yml up -d frontend
        
        echo "Frontend deployment complete"
EOF
    
    echo -e "${GREEN}✓ Frontend deployment complete${NC}"
}

# ====== Health check ======
health_check() {
    echo ""
    echo -e "${BLUE}--- Running Health Checks ---${NC}"
    
    local backend_url="${API_URL:-http://localhost:3001}/health"
    local frontend_url="${FRONTEND_URL:-http://localhost:8080}/health"
    
    if [ "$ENVIRONMENT" = "production" ]; then
        backend_url="https://api.netawin.com/health"
        frontend_url="https://netawin.com/health"
    elif [ "$ENVIRONMENT" = "staging" ]; then
        backend_url="https://staging-api.netawin.com/health"
        frontend_url="https://staging.netawin.com/health"
    fi
    
    # Check backend
    if command -v curl &> /dev/null; then
        echo -e "${BLUE}Checking backend: $backend_url${NC}"
        if curl -f -s "$backend_url" > /dev/null 2>&1; then
            echo -e "${GREEN}✓ Backend is healthy${NC}"
        else
            echo -e "${YELLOW}Warning: Backend health check failed${NC}"
        fi
        
        echo -e "${BLUE}Checking frontend: $frontend_url${NC}"
        if curl -f -s "$frontend_url" > /dev/null 2>&1; then
            echo -e "${GREEN}✓ Frontend is healthy${NC}"
        else
            echo -e "${YELLOW}Warning: Frontend health check failed${NC}"
        fi
    fi
}

# ====== Rollback ======
rollback() {
    echo ""
    echo -e "${YELLOW}--- Rolling Back Deployment ---${NC}"
    
    local deploy_host="${DEPLOY_HOST:-}"
    local deploy_user="${DEPLOY_USER:-deploy}"
    
    if [ -z "$deploy_host" ]; then
        echo -e "${RED}Error: DEPLOY_HOST not set${NC}"
        return 1
    fi
    
    if [ -n "${DEPLOY_KEY:-}" ]; then
        mkdir -p ~/.ssh
        echo "$DEPLOY_KEY" > ~/.ssh/deploy_key
        chmod 600 ~/.ssh/deploy_key
    fi
    
    local ssh_opts="-o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -i ~/.ssh/deploy_key"
    
    ssh $ssh_opts "$deploy_user@$deploy_host" << 'EOF'
        cd /home/deploy/netawin
        git revert HEAD
        docker-compose -f docker-compose.$ENVIRONMENT.yml up -d
        echo "Rollback complete"
EOF
    
    echo -e "${GREEN}✓ Rollback complete${NC}"
}

# ====== Main execution ======
main() {
    check_prerequisites
    
    case $SERVICE in
        backend)
            deploy_backend
            ;;
        frontend)
            deploy_frontend
            ;;
        all)
            deploy_backend
            deploy_frontend
            ;;
    esac
    
    health_check
    
    echo ""
    echo -e "${GREEN}=== Deployment Complete ===${NC}"
}

# Run main function
main
