#!/bin/bash

################################################################################
# Vercel & Railway Deployment Setup Script
# Automated setup for production deployment
#
# Usage: ./deploy-vercel-railway.sh
# Prerequisites: Node.js, npm, git, GitHub account
################################################################################

set -e

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_header() {
    echo -e "\n${BLUE}════════════════════════════════════════════════════════${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}════════════════════════════════════════════════════════${NC}\n"
}

log_success() {
    echo -e "${GREEN}✓${NC} $1"
}

log_error() {
    echo -e "${RED}✗${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}⚠${NC} $1"
}

log_info() {
    echo -e "${BLUE}ℹ${NC} $1"
}

################################################################################
# Step 1: Check Prerequisites
################################################################################

step_check_prerequisites() {
    log_header "Step 1: Checking Prerequisites"

    # Check Node.js
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node -v)
        log_success "Node.js installed: $NODE_VERSION"
    else
        log_error "Node.js not found. Install from https://nodejs.org"
        exit 1
    fi

    # Check npm
    if command -v npm &> /dev/null; then
        NPM_VERSION=$(npm -v)
        log_success "npm installed: $NPM_VERSION"
    else
        log_error "npm not found"
        exit 1
    fi

    # Check git
    if command -v git &> /dev/null; then
        log_success "Git installed"
    else
        log_error "Git not found. Install from https://git-scm.com"
        exit 1
    fi

    # Check GitHub CLI (optional)
    if command -v gh &> /dev/null; then
        log_success "GitHub CLI installed"
    else
        log_warn "GitHub CLI not found. Install for easier setup: https://cli.github.com"
    fi

    echo ""
    read -p "Prerequisites check passed. Continue? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
}

################################################################################
# Step 2: Install Vercel CLI
################################################################################

step_install_vercel_cli() {
    log_header "Step 2: Installing Vercel CLI"

    if command -v vercel &> /dev/null; then
        VERCEL_VERSION=$(vercel --version)
        log_success "Vercel CLI already installed: $VERCEL_VERSION"
    else
        log_info "Installing Vercel CLI..."
        npm install -g vercel
        log_success "Vercel CLI installed"
    fi

    # Login to Vercel
    log_info "Authenticating with Vercel..."
    vercel login
    log_success "Logged in to Vercel"
}

################################################################################
# Step 3: Install Railway CLI
################################################################################

step_install_railway_cli() {
    log_header "Step 3: Installing Railway CLI"

    if command -v railway &> /dev/null; then
        RAILWAY_VERSION=$(railway --version)
        log_success "Railway CLI already installed: $RAILWAY_VERSION"
    else
        log_info "Installing Railway CLI..."
        npm install -g @railway/cli
        log_success "Railway CLI installed"
    fi

    # Login to Railway
    log_info "Authenticating with Railway..."
    railway login
    log_success "Logged in to Railway"
}

################################################################################
# Step 4: Configure Frontend (Vercel)
################################################################################

step_configure_frontend() {
    log_header "Step 4: Configuring Frontend for Vercel"

    cd nw-frontend

    # Check if vercel.json exists
    if [ -f "vercel.json" ]; then
        log_success "vercel.json already exists"
    else
        log_info "Creating vercel.json..."
        cat > vercel.json << 'EOF'
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=3600, must-revalidate"
        }
      ]
    },
    {
      "source": "/static/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
EOF
        log_success "Created vercel.json"
    fi

    # Check if .env.production exists
    if [ ! -f ".env.production" ]; then
        log_warn "Creating .env.production template..."
        cat > .env.production << 'EOF'
VITE_API_BASE_URL=https://api.netawin.com/api/v1
VITE_APP_ENV=production
VITE_SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
EOF
        log_warn "Update .env.production with your actual values"
    else
        log_success ".env.production exists"
    fi

    cd ..
    log_success "Frontend configured"
}

################################################################################
# Step 5: Configure Backend (Railway)
################################################################################

step_configure_backend() {
    log_header "Step 5: Configuring Backend for Railway"

    cd nw-backend

    # Check if Dockerfile exists
    if [ -f "Dockerfile" ]; then
        log_success "Dockerfile already exists"
    else
        log_error "Dockerfile not found in nw-backend"
        exit 1
    fi

    # Check if .dockerignore exists
    if [ -f ".dockerignore" ]; then
        log_success ".dockerignore already exists"
    else
        log_warn "Creating .dockerignore..."
        touch .dockerignore
    fi

    cd ..
    log_success "Backend configured"
}

################################################################################
# Step 6: Deploy Frontend to Vercel
################################################################################

step_deploy_frontend() {
    log_header "Step 6: Deploying Frontend to Vercel"

    cd nw-frontend

    log_info "Deploying to Vercel..."
    vercel --prod

    log_success "Frontend deployed!"
    vercel env ls
    
    cd ..
}

################################################################################
# Step 7: Create Railway Project
################################################################################

step_create_railway_project() {
    log_header "Step 7: Setting up Railway Project"

    log_info "Creating Railway project..."
    log_info "Please visit https://railway.app/dashboard to:"
    log_info "  1. Create a new project"
    log_info "  2. Add your backend repository"
    log_info "  3. Add PostgreSQL service"
    log_info "  4. Add Redis service"
    log_info ""
    log_info "Then run: railway link"

    read -p "Have you created the Railway project? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi

    cd nw-backend
    railway link
    log_success "Linked to Railway project"
    cd ..
}

################################################################################
# Step 8: Configure Railway Services
################################################################################

step_configure_railway_services() {
    log_header "Step 8: Configuring Railway Services"

    log_info "Setting up environment variables..."

    cd nw-backend

    # Generate secrets
    JWT_ACCESS_SECRET=$(openssl rand -base64 32)
    JWT_REFRESH_SECRET=$(openssl rand -base64 32)

    log_info "Generated JWT secrets (save these):"
    echo "  JWT_ACCESS_SECRET: $JWT_ACCESS_SECRET"
    echo "  JWT_REFRESH_SECRET: $JWT_REFRESH_SECRET"

    # Set environment variables in Railway
    log_info "Setting environment variables in Railway..."
    railway variables set NODE_ENV production
    railway variables set PORT 3000
    railway variables set JWT_ACCESS_SECRET "$JWT_ACCESS_SECRET"
    railway variables set JWT_REFRESH_SECRET "$JWT_REFRESH_SECRET"
    railway variables set LOG_LEVEL info

    log_success "Environment variables configured"

    # Run migrations
    log_info "Running database migrations..."
    railway run npm run db:migrate:deploy
    log_success "Migrations completed"

    cd ..
}

################################################################################
# Step 9: Configure Custom Domains
################################################################################

step_configure_domains() {
    log_header "Step 9: Configuring Custom Domains"

    log_info "For Vercel (Frontend):"
    log_info "  1. Go to https://vercel.com/dashboard"
    log_info "  2. Select project"
    log_info "  3. Settings → Domains"
    log_info "  4. Add: netawin.com"
    log_info "  5. Update DNS at your registrar"
    echo ""

    log_info "For Railway (Backend):"
    log_info "  1. Go to https://railway.app/dashboard"
    log_info "  2. Select project → Backend service"
    log_info "  3. Settings → Domain"
    log_info "  4. Add: api.netawin.com"
    log_info "  5. Update DNS at your registrar"
    echo ""

    log_warn "DNS propagation can take up to 24 hours"

    read -p "Have you configured domains? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        log_warn "Skipping domain verification"
    fi
}

################################################################################
# Step 10: Verify Deployment
################################################################################

step_verify_deployment() {
    log_header "Step 10: Verifying Deployment"

    sleep 5

    # Test frontend
    log_info "Testing frontend..."
    if curl -s -I https://netawin.com | grep -q "200\|301\|302"; then
        log_success "Frontend is accessible"
    else
        log_warn "Frontend may not be responding yet (DNS propagation?)"
    fi

    # Test backend
    log_info "Testing backend API..."
    if curl -s https://api.netawin.com/health | grep -q "service"; then
        log_success "Backend API is responding"
    else
        log_warn "Backend API may not be responding yet (DNS propagation?)"
    fi

    # Test database
    log_info "Testing database connectivity..."
    if curl -s https://api.netawin.com/health/detailed | grep -q "database"; then
        log_success "Database is connected"
    else
        log_warn "Database may not be connected - check logs"
    fi

    log_success "Verification complete!"
}

################################################################################
# Step 11: Setup Monitoring
################################################################################

step_setup_monitoring() {
    log_header "Step 11: Setting Up Monitoring & Alerts"

    log_info "Configure in Vercel Dashboard:"
    log_info "  1. Enable Analytics"
    log_info "  2. Connect Sentry account"
    log_info "  3. Add custom metrics"
    echo ""

    log_info "Configure in Railway Dashboard:"
    log_info "  1. Enable alerts for CPU > 80%"
    log_info "  2. Enable alerts for Memory > 90%"
    log_info "  3. Enable alerts for Error rate > 10%"
    log_info "  4. Add Slack webhook integration"
    echo ""

    read -p "Have you configured monitoring? (y/n) " -n 1 -r
    echo
}

################################################################################
# Summary
################################################################################

step_summary() {
    log_header "Deployment Summary"

    echo "✓ Setup Complete!"
    echo ""
    echo "Your application is now deployed with:"
    echo "  • Frontend: Vercel (https://netawin.com)"
    echo "  • Backend: Railway (https://api.netawin.com)"
    echo "  • Database: Railway PostgreSQL"
    echo "  • Cache: Railway Redis"
    echo ""
    echo "Dashboard URLs:"
    echo "  • Vercel: https://vercel.com/dashboard"
    echo "  • Railway: https://railway.app/dashboard"
    echo ""
    echo "Next steps:"
    echo "  1. Monitor dashboards for 24 hours"
    echo "  2. Verify backups are working"
    echo "  3. Test rollback procedures"
    echo "  4. Brief team on deployment"
    echo "  5. Monitor error rates in Sentry"
    echo ""
}

################################################################################
# Main Execution
################################################################################

main() {
    echo -e "${BLUE}"
    echo "╔════════════════════════════════════════════════════════╗"
    echo "║  Vercel & Railway Production Deployment Setup         ║"
    echo "╚════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
    echo ""

    # Run steps
    step_check_prerequisites
    step_install_vercel_cli
    step_install_railway_cli
    step_configure_frontend
    step_configure_backend
    step_deploy_frontend
    step_create_railway_project
    step_configure_railway_services
    step_configure_domains
    sleep 10  # Wait for initial deployment
    step_verify_deployment
    step_setup_monitoring
    step_summary

    echo -e "${GREEN}✓ Setup complete!${NC}"
}

# Run main function
main
