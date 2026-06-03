#!/bin/bash
# Environment Verification Script
# Run this to validate that your development environment is properly configured

set -e

echo "🔍 NetaWin Environment Verification"
echo "=================================="
echo ""

# Check PostgreSQL
echo "1️⃣  Checking PostgreSQL..."
if command -v psql &> /dev/null; then
    echo "   ✅ PostgreSQL CLI installed"
    if psql -U postgres -d netawin_dev -c "SELECT 1" &> /dev/null; then
        echo "   ✅ Can connect to netawin_dev database"
    else
        echo "   ⚠️  Cannot connect to netawin_dev (it may not exist or DB is down)"
    fi
else
    echo "   ❌ PostgreSQL CLI not found - install with: brew install postgresql"
fi
echo ""

# Check Redis
echo "2️⃣  Checking Redis..."
if command -v redis-cli &> /dev/null; then
    echo "   ✅ Redis CLI installed"
    if redis-cli ping | grep -q "PONG"; then
        echo "   ✅ Redis is running"
    else
        echo "   ❌ Redis is not running - start with: redis-server"
    fi
else
    echo "   ⚠️  Redis CLI not found - install with: brew install redis"
fi
echo ""

# Check Backend Environment
echo "3️⃣  Checking Backend Configuration..."
if [ -f "nw-backend/.env.development" ]; then
    echo "   ✅ Backend .env.development exists"
    
    # Check for required variables
    if grep -q "DATABASE_URL" nw-backend/.env.development; then
        echo "   ✅ DATABASE_URL configured"
    else
        echo "   ❌ DATABASE_URL not found in .env.development"
    fi
    
    if grep -q "REDIS_URL" nw-backend/.env.development; then
        echo "   ✅ REDIS_URL configured"
    else
        echo "   ❌ REDIS_URL not found in .env.development"
    fi
else
    echo "   ❌ Backend .env.development not found"
fi
echo ""

# Check Frontend Environment
echo "4️⃣  Checking Frontend Configuration..."
if [ -f "nw-frontend/.env.development" ]; then
    echo "   ✅ Frontend .env.development exists"
    
    if grep -q "VITE_API_BASE_URL" nw-frontend/.env.development; then
        echo "   ✅ VITE_API_BASE_URL configured"
    else
        echo "   ❌ VITE_API_BASE_URL not found in .env.development"
    fi
else
    echo "   ❌ Frontend .env.development not found"
fi
echo ""

# Check Backend Dependencies
echo "5️⃣  Checking Backend Dependencies..."
if [ -d "nw-backend/node_modules" ]; then
    echo "   ✅ Backend node_modules exist"
else
    echo "   ⚠️  Backend node_modules not found - run: cd nw-backend && npm install"
fi
echo ""

# Check Frontend Dependencies
echo "6️⃣  Checking Frontend Dependencies..."
if [ -d "nw-frontend/node_modules" ]; then
    echo "   ✅ Frontend node_modules exist"
else
    echo "   ⚠️  Frontend node_modules not found - run: cd nw-frontend && npm install"
fi
echo ""

echo "=================================="
echo "✅ Verification complete!"
echo ""
echo "Next steps:"
echo "1. cd nw-backend && npm run dev"
echo "2. cd nw-frontend && npm run dev  (in another terminal)"
echo "3. Visit http://localhost:5173"
