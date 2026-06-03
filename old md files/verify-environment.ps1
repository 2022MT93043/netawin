# Environment Verification Script for Windows
# Run this to validate that your development environment is properly configured
# Usage: .\verify-environment.ps1

Write-Host "🔍 NetaWin Environment Verification" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

# Check PostgreSQL
Write-Host "1️⃣  Checking PostgreSQL..." -ForegroundColor Yellow
try {
    $null = psql --version 2>$null
    Write-Host "   ✅ PostgreSQL CLI installed" -ForegroundColor Green
    
    try {
        $result = psql -U postgres -d netawin_dev -c "SELECT 1" 2>$null
        if ($?) {
            Write-Host "   ✅ Can connect to netawin_dev database" -ForegroundColor Green
        }
    }
    catch {
        Write-Host "   ⚠️  Cannot connect to netawin_dev (it may not exist or DB is down)" -ForegroundColor Yellow
    }
}
catch {
    Write-Host "   ❌ PostgreSQL CLI not found - download from: https://www.postgresql.org/download/windows/" -ForegroundColor Red
}
Write-Host ""

# Check Redis
Write-Host "2️⃣  Checking Redis..." -ForegroundColor Yellow
try {
    $result = redis-cli ping 2>$null
    if ($result -like "*PONG*") {
        Write-Host "   ✅ Redis CLI installed and Redis is running" -ForegroundColor Green
    }
}
catch {
    Write-Host "   ⚠️  Redis not found or not running - download from: https://github.com/microsoftarchive/redis/releases" -ForegroundColor Yellow
}
Write-Host ""

# Check Backend Environment
Write-Host "3️⃣  Checking Backend Configuration..." -ForegroundColor Yellow
if (Test-Path "nw-backend\.env.development") {
    Write-Host "   ✅ Backend .env.development exists" -ForegroundColor Green
    
    $content = Get-Content "nw-backend\.env.development"
    if ($content -match "DATABASE_URL") {
        Write-Host "   ✅ DATABASE_URL configured" -ForegroundColor Green
    } else {
        Write-Host "   ❌ DATABASE_URL not found in .env.development" -ForegroundColor Red
    }
    
    if ($content -match "REDIS_URL") {
        Write-Host "   ✅ REDIS_URL configured" -ForegroundColor Green
    } else {
        Write-Host "   ❌ REDIS_URL not found in .env.development" -ForegroundColor Red
    }
} else {
    Write-Host "   ❌ Backend .env.development not found" -ForegroundColor Red
}
Write-Host ""

# Check Frontend Environment
Write-Host "4️⃣  Checking Frontend Configuration..." -ForegroundColor Yellow
if (Test-Path "nw-frontend\.env.development") {
    Write-Host "   ✅ Frontend .env.development exists" -ForegroundColor Green
    
    $content = Get-Content "nw-frontend\.env.development"
    if ($content -match "VITE_API_BASE_URL") {
        Write-Host "   ✅ VITE_API_BASE_URL configured" -ForegroundColor Green
    } else {
        Write-Host "   ❌ VITE_API_BASE_URL not found in .env.development" -ForegroundColor Red
    }
} else {
    Write-Host "   ❌ Frontend .env.development not found" -ForegroundColor Red
}
Write-Host ""

# Check Backend Dependencies
Write-Host "5️⃣  Checking Backend Dependencies..." -ForegroundColor Yellow
if (Test-Path "nw-backend\node_modules") {
    Write-Host "   ✅ Backend node_modules exist" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  Backend node_modules not found - run: cd nw-backend && npm install" -ForegroundColor Yellow
}
Write-Host ""

# Check Frontend Dependencies
Write-Host "6️⃣  Checking Frontend Dependencies..." -ForegroundColor Yellow
if (Test-Path "nw-frontend\node_modules") {
    Write-Host "   ✅ Frontend node_modules exist" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  Frontend node_modules not found - run: cd nw-frontend && npm install" -ForegroundColor Yellow
}
Write-Host ""

Write-Host "===================================" -ForegroundColor Cyan
Write-Host "✅ Verification complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. cd nw-backend && npm run dev" -ForegroundColor White
Write-Host "2. cd nw-frontend && npm run dev  (in another terminal)" -ForegroundColor White
Write-Host "3. Visit http://localhost:5173" -ForegroundColor White
