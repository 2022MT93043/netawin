#!/bin/bash

################################################################################
# Post-Deployment Validation Script
# Run after deploying to production to verify all systems are operational
#
# Usage: ./post-deployment-validation.sh [api_url] [app_url]
# Example: ./post-deployment-validation.sh https://api.netawin.com https://netawin.com
################################################################################

set -e

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default URLs
API_BASE_URL="${1:-https://api.netawin.com}"
APP_BASE_URL="${2:-https://netawin.com}"

# Counters
PASSED=0
FAILED=0
WARNINGS=0

# Test timeout (seconds)
TIMEOUT=10

################################################################################
# Helper Functions
################################################################################

log_header() {
    echo -e "\n${BLUE}════════════════════════════════════════════════════════${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}════════════════════════════════════════════════════════${NC}\n"
}

log_pass() {
    echo -e "${GREEN}✓ PASS${NC}: $1"
    ((PASSED++))
}

log_fail() {
    echo -e "${RED}✗ FAIL${NC}: $1"
    ((FAILED++))
}

log_warn() {
    echo -e "${YELLOW}⚠ WARN${NC}: $1"
    ((WARNINGS++))
}

log_info() {
    echo -e "${BLUE}ℹ${NC}: $1"
}

################################################################################
# Connectivity Tests
################################################################################

test_api_connectivity() {
    log_header "API Connectivity Tests"

    # Test DNS resolution
    if getent hosts $(echo $API_BASE_URL | cut -d'/' -f3) > /dev/null 2>&1; then
        log_pass "DNS resolution for API domain"
    else
        log_fail "DNS resolution for API domain"
        return 1
    fi

    # Test API health endpoint
    response=$(curl -s -w "\n%{http_code}" --connect-timeout $TIMEOUT "$API_BASE_URL/health")
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | head -n1)

    if [ "$http_code" = "200" ]; then
        log_pass "API health endpoint responding (HTTP $http_code)"
    else
        log_fail "API health endpoint not responding (HTTP $http_code)"
        return 1
    fi

    # Verify response format
    if echo "$body" | grep -q "service\|status"; then
        log_pass "API health response contains expected fields"
    else
        log_warn "API health response format unexpected: $body"
    fi
}

test_frontend_connectivity() {
    log_header "Frontend Connectivity Tests"

    # Test DNS resolution
    if getent hosts $(echo $APP_BASE_URL | cut -d'/' -f3) > /dev/null 2>&1; then
        log_pass "DNS resolution for frontend domain"
    else
        log_fail "DNS resolution for frontend domain"
        return 1
    fi

    # Test frontend page load
    response=$(curl -s -w "\n%{http_code}" --connect-timeout $TIMEOUT "$APP_BASE_URL")
    http_code=$(echo "$response" | tail -n1)

    if [ "$http_code" = "200" ]; then
        log_pass "Frontend page loading (HTTP $http_code)"
    else
        log_fail "Frontend not loading (HTTP $http_code)"
        return 1
    fi

    # Check for React app markers
    body=$(echo "$response" | head -n1)
    if echo "$body" | grep -q "root\|React"; then
        log_pass "Frontend contains React application markers"
    else
        log_warn "Frontend may not be React app or is returning unexpected content"
    fi
}

################################################################################
# Health & Status Tests
################################################################################

test_detailed_health() {
    log_header "Detailed Health Checks"

    response=$(curl -s --connect-timeout $TIMEOUT "$API_BASE_URL/health/detailed")

    # Check database status
    if echo "$response" | grep -q "database"; then
        db_status=$(echo "$response" | grep -o '"database":"[^"]*"' | head -1)
        if [[ "$db_status" == *"connected"* ]] || [[ "$db_status" == *"healthy"* ]]; then
            log_pass "Database connectivity verified ($db_status)"
        else
            log_fail "Database not healthy ($db_status)"
        fi
    else
        log_warn "Database status not included in health response"
    fi

    # Check cache/Redis status
    if echo "$response" | grep -q "redis\|cache"; then
        cache_status=$(echo "$response" | grep -o '"redis":"[^"]*"\|"cache":"[^"]*"' | head -1)
        if [[ "$cache_status" == *"connected"* ]] || [[ "$cache_status" == *"healthy"* ]]; then
            log_pass "Cache/Redis connectivity verified ($cache_status)"
        else
            log_fail "Cache/Redis not healthy ($cache_status)"
        fi
    else
        log_warn "Cache/Redis status not included in health response"
    fi

    # Check readiness
    readiness=$(curl -s --connect-timeout $TIMEOUT "$API_BASE_URL/ready")
    if [ $? -eq 0 ]; then
        log_pass "Readiness check endpoint responding"
    else
        log_fail "Readiness check endpoint failed"
    fi
}

################################################################################
# SSL/TLS Tests
################################################################################

test_ssl_certificate() {
    log_header "SSL/TLS Certificate Tests"

    api_domain=$(echo $API_BASE_URL | cut -d'/' -f3)
    app_domain=$(echo $APP_BASE_URL | cut -d'/' -f3)

    # Test API certificate
    cert_info=$(echo | openssl s_client -servername $api_domain -connect $api_domain:443 2>/dev/null | openssl x509 -noout -dates -subject 2>/dev/null)

    if [ $? -eq 0 ]; then
        log_pass "API SSL certificate is valid"
        cert_expiry=$(echo "$cert_info" | grep notAfter | cut -d'=' -f2)
        log_info "  Certificate expires: $cert_expiry"

        # Check if certificate expires within 30 days
        expiry_epoch=$(date -d "$cert_expiry" +%s)
        current_epoch=$(date +%s)
        days_until_expiry=$(( ($expiry_epoch - $current_epoch) / 86400 ))

        if [ $days_until_expiry -lt 30 ]; then
            log_warn "Certificate expires in $days_until_expiry days"
        else
            log_pass "Certificate expires in $days_until_expiry days"
        fi
    else
        log_fail "API SSL certificate validation failed"
    fi

    # Test frontend certificate
    cert_info=$(echo | openssl s_client -servername $app_domain -connect $app_domain:443 2>/dev/null | openssl x509 -noout -dates 2>/dev/null)

    if [ $? -eq 0 ]; then
        log_pass "Frontend SSL certificate is valid"
    else
        log_fail "Frontend SSL certificate validation failed"
    fi
}

test_https_redirect() {
    log_header "HTTPS Redirect Tests"

    # Test API HTTP -> HTTPS redirect
    response=$(curl -s -w "\n%{http_code}" -L --max-redirs 1 "http://api.netawin.com/health")
    http_code=$(echo "$response" | tail -n1)

    if [ "$http_code" = "200" ]; then
        log_pass "API HTTP -> HTTPS redirect working"
    else
        log_warn "API HTTP redirect returned HTTP $http_code (expected 301/302)"
    fi

    # Test frontend HTTP -> HTTPS redirect
    response=$(curl -s -w "\n%{http_code}" -L --max-redirs 1 "http://netawin.com/")
    http_code=$(echo "$response" | tail -n1)

    if [ "$http_code" = "200" ]; then
        log_pass "Frontend HTTP -> HTTPS redirect working"
    else
        log_warn "Frontend HTTP redirect returned HTTP $http_code (expected 301/302)"
    fi
}

################################################################################
# Security Tests
################################################################################

test_security_headers() {
    log_header "Security Headers Tests"

    headers=$(curl -s -I --connect-timeout $TIMEOUT "$API_BASE_URL/health")

    # Check X-Content-Type-Options
    if echo "$headers" | grep -qi "x-content-type-options"; then
        log_pass "X-Content-Type-Options header present"
    else
        log_fail "X-Content-Type-Options header missing"
    fi

    # Check X-Frame-Options
    if echo "$headers" | grep -qi "x-frame-options"; then
        log_pass "X-Frame-Options header present"
    else
        log_fail "X-Frame-Options header missing"
    fi

    # Check HSTS
    if echo "$headers" | grep -qi "strict-transport-security"; then
        log_pass "HSTS header present"
    else
        log_warn "HSTS header missing (recommended)"
    fi

    # Check Content-Security-Policy
    if echo "$headers" | grep -qi "content-security-policy"; then
        log_pass "Content-Security-Policy header present"
    else
        log_warn "Content-Security-Policy header missing (recommended)"
    fi
}

test_cors_headers() {
    log_header "CORS Configuration Tests"

    app_domain=$(echo $APP_BASE_URL | cut -d'/' -f3)

    cors_response=$(curl -s -I \
        -H "Origin: https://$app_domain" \
        "$API_BASE_URL/health")

    if echo "$cors_response" | grep -qi "access-control-allow-origin"; then
        log_pass "CORS headers configured"
        origin=$(echo "$cors_response" | grep -i "access-control-allow-origin" | head -1)
        log_info "  $origin"
    else
        log_warn "CORS headers not found in response"
    fi
}

test_no_sensitive_headers() {
    log_header "Sensitive Headers Test"

    headers=$(curl -s -I --connect-timeout $TIMEOUT "$API_BASE_URL/health")

    # Check for X-Powered-By (should be removed)
    if echo "$headers" | grep -qi "x-powered-by"; then
        log_warn "X-Powered-By header exposed (should be removed)"
    else
        log_pass "X-Powered-By header not exposed"
    fi

    # Check for Server header
    if echo "$headers" | grep -qi "^Server:"; then
        log_warn "Server header exposed (consider obfuscating)"
    else
        log_pass "Server header not exposed"
    fi
}

################################################################################
# Authentication & Authorization Tests
################################################################################

test_authentication() {
    log_header "Authentication Tests"

    # Test with invalid token
    response=$(curl -s -w "\n%{http_code}" \
        -H "Authorization: Bearer invalid-token" \
        --connect-timeout $TIMEOUT \
        "$API_BASE_URL/api/v1/users/me" 2>/dev/null)
    http_code=$(echo "$response" | tail -n1)

    if [ "$http_code" = "401" ]; then
        log_pass "Invalid token properly rejected (HTTP 401)"
    elif [ "$http_code" = "403" ]; then
        log_pass "Invalid token forbidden (HTTP 403)"
    elif [ "$http_code" = "200" ]; then
        log_warn "Endpoint returned 200 for invalid token (may not require auth)"
    else
        log_info "Endpoint returned HTTP $http_code for invalid token"
    fi

    # Test without token
    response=$(curl -s -w "\n%{http_code}" \
        --connect-timeout $TIMEOUT \
        "$API_BASE_URL/api/v1/users/me" 2>/dev/null)
    http_code=$(echo "$response" | tail -n1)

    if [ "$http_code" = "401" ]; then
        log_pass "Missing auth token properly rejected (HTTP 401)"
    elif [ "$http_code" = "200" ]; then
        log_warn "Endpoint returned 200 without auth token (may not require auth)"
    else
        log_info "Endpoint returned HTTP $http_code without auth token"
    fi
}

################################################################################
# Performance Tests
################################################################################

test_response_times() {
    log_header "Response Time Tests"

    # Test API response time
    total_time=0
    samples=5

    for i in $(seq 1 $samples); do
        time=$(curl -s -w "%{time_total}" -o /dev/null --connect-timeout $TIMEOUT "$API_BASE_URL/health")
        total_time=$(echo "$total_time + $time" | bc)
    done

    avg_time=$(echo "scale=3; $total_time / $samples" | bc)
    avg_ms=$(echo "$avg_time * 1000" | bc | cut -d'.' -f1)

    if (( $(echo "$avg_time < 0.5" | bc -l) )); then
        log_pass "API response time excellent: ${avg_ms}ms average"
    elif (( $(echo "$avg_time < 1.0" | bc -l) )); then
        log_pass "API response time good: ${avg_ms}ms average"
    elif (( $(echo "$avg_time < 2.0" | bc -l) )); then
        log_warn "API response time acceptable: ${avg_ms}ms average"
    else
        log_warn "API response time slow: ${avg_ms}ms average"
    fi

    # Test frontend response time
    total_time=0
    for i in $(seq 1 $samples); do
        time=$(curl -s -w "%{time_total}" -o /dev/null --connect-timeout $TIMEOUT "$APP_BASE_URL")
        total_time=$(echo "$total_time + $time" | bc)
    done

    avg_time=$(echo "scale=3; $total_time / $samples" | bc)
    avg_ms=$(echo "$avg_time * 1000" | bc | cut -d'.' -f1)

    if (( $(echo "$avg_time < 1.0" | bc -l) )); then
        log_pass "Frontend response time excellent: ${avg_ms}ms average"
    elif (( $(echo "$avg_time < 2.0" | bc -l) )); then
        log_pass "Frontend response time good: ${avg_ms}ms average"
    elif (( $(echo "$avg_time < 3.0" | bc -l) )); then
        log_warn "Frontend response time acceptable: ${avg_ms}ms average"
    else
        log_warn "Frontend response time slow: ${avg_ms}ms average"
    fi
}

################################################################################
# Database Tests
################################################################################

test_database_connectivity() {
    log_header "Database Connectivity Tests"

    # This requires database access - would need credentials
    # For now, we test via health check endpoint which includes DB check

    response=$(curl -s --connect-timeout $TIMEOUT "$API_BASE_URL/ready")
    if [ $? -eq 0 ]; then
        log_pass "Readiness probe responds (includes DB check)"
        log_info "  For direct DB testing, connect with credentials to RDS endpoint"
    else
        log_fail "Readiness probe failed"
    fi
}

################################################################################
# CDN & Caching Tests
################################################################################

test_cdn_caching() {
    log_header "CDN & Caching Tests"

    # Test cache headers for static assets
    headers=$(curl -s -I --connect-timeout $TIMEOUT "$APP_BASE_URL/index.html")

    if echo "$headers" | grep -qi "cache-control"; then
        cache_control=$(echo "$headers" | grep -i "cache-control" | head -1)
        log_pass "Cache-Control header present"
        log_info "  $cache_control"
    else
        log_warn "Cache-Control header missing on HTML"
    fi

    # Check for ETag or Last-Modified
    if echo "$headers" | grep -qi "etag\|last-modified"; then
        log_pass "ETag or Last-Modified header present (good for cache validation)"
    else
        log_warn "ETag or Last-Modified header missing"
    fi

    # Check CloudFront headers (if using CloudFront)
    if echo "$headers" | grep -qi "x-cache\|via.*cloudfront"; then
        log_pass "CloudFront distribution detected"
    else
        log_info "CloudFront headers not visible (may be behind ALB)"
    fi
}

################################################################################
# Error Handling Tests
################################################################################

test_error_handling() {
    log_header "Error Handling Tests"

    # Test 404 error
    response=$(curl -s -w "\n%{http_code}" \
        --connect-timeout $TIMEOUT \
        "$API_BASE_URL/api/v1/nonexistent-endpoint")
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | head -n1)

    if [ "$http_code" = "404" ]; then
        log_pass "404 errors handled correctly"
    else
        log_warn "Nonexistent endpoint returned HTTP $http_code instead of 404"
    fi

    # Test 500 error handling (POST with invalid data)
    response=$(curl -s -w "\n%{http_code}" \
        -X POST \
        -H "Content-Type: application/json" \
        -d '{}' \
        --connect-timeout $TIMEOUT \
        "$API_BASE_URL/api/v1/auth/login")
    http_code=$(echo "$response" | tail -n1)

    if [ "$http_code" -ge "400" ] && [ "$http_code" -lt "600" ]; then
        log_pass "Invalid request handled with appropriate error status ($http_code)"
    else
        log_warn "Invalid request returned unexpected status ($http_code)"
    fi
}

################################################################################
# Monitoring & Logging Tests
################################################################################

test_logging_configured() {
    log_header "Logging & Monitoring Tests"

    log_info "Logging verification steps:"
    log_info "  1. Check CloudWatch Logs:"
    log_info "     - /netawin/backend"
    log_info "     - /netawin/frontend"
    log_info "     - /netawin/database"
    log_info "     - /netawin/alb"
    log_info ""
    log_info "  2. Verify log entries appearing:"
    log_info "     aws logs tail /netawin/backend --follow"
    log_info ""
    log_info "  3. Check CloudWatch Dashboards:"
    log_info "     - Open AWS Console"
    log_info "     - CloudWatch → Dashboards"
    log_info "     - Verify metrics are collected"
    log_info ""

    # This would require AWS CLI access
    # Check if metrics are available
    if command -v aws &> /dev/null; then
        log_pass "AWS CLI available for detailed monitoring checks"
        log_info "  Run: aws cloudwatch list-metrics --namespace AWS/ECS"
    else
        log_info "AWS CLI not available - install for detailed metric checks"
    fi
}

################################################################################
# Database Backup Tests
################################################################################

test_backup_configuration() {
    log_header "Backup & Disaster Recovery Tests"

    log_info "Backup verification checklist:"
    log_info "  1. RDS Automated Backups:"
    log_info "     - Verify 35-day retention in AWS RDS Console"
    log_info "     - Check automated snapshot schedule"
    log_info ""
    log_info "  2. Manual Backups to S3:"
    log_info "     - Check netawin-backups S3 bucket"
    log_info "     - Verify recent backup files"
    log_info "     - aws s3 ls s3://netawin-backups/"
    log_info ""
    log_info "  3. Test Restore Process:"
    log_info "     - Create backup: ./scripts/backup-database.sh production"
    log_info "     - Upload to S3: ./scripts/upload-backup.sh"
    log_info "     - Verify in S3 console"
    log_info ""
    log_info "  4. Monthly Disaster Recovery Drill:"
    log_info "     - Restore from backup to test environment"
    log_info "     - Verify data integrity"
    log_info "     - Document recovery time"
    log_info ""
}

################################################################################
# Summary & Reporting
################################################################################

print_summary() {
    echo ""
    log_header "Post-Deployment Validation Summary"

    total=$((PASSED + FAILED + WARNINGS))
    pass_rate=$(( (PASSED * 100) / total ))

    echo -e "Tests Run:    $total"
    echo -e "${GREEN}Passed:       $PASSED${NC}"
    echo -e "${RED}Failed:       $FAILED${NC}"
    echo -e "${YELLOW}Warnings:     $WARNINGS${NC}"
    echo -e "Pass Rate:    ${pass_rate}%"
    echo ""

    if [ $FAILED -eq 0 ]; then
        echo -e "${GREEN}✓ All critical checks passed!${NC}"
        echo ""
        echo "Deployment successful. Next steps:"
        echo "  1. Monitor CloudWatch dashboards for next 24 hours"
        echo "  2. Review error logs in CloudWatch Logs"
        echo "  3. Verify database backups"
        echo "  4. Brief team on deployment"
        echo "  5. Document any custom configurations"
        return 0
    else
        echo -e "${RED}✗ Some checks failed. Review above for details.${NC}"
        echo ""
        echo "Next steps:"
        echo "  1. Review failed tests in output above"
        echo "  2. Check infrastructure configuration"
        echo "  3. Review security groups and IAM roles"
        echo "  4. Verify environment variables"
        echo "  5. Check application logs"
        return 1
    fi
}

################################################################################
# Main Execution
################################################################################

main() {
    echo -e "${BLUE}"
    echo "╔════════════════════════════════════════════════════════╗"
    echo "║   Post-Deployment Validation for NetaWin Production   ║"
    echo "╚════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
    echo ""
    echo "API URL:     $API_BASE_URL"
    echo "App URL:     $APP_BASE_URL"
    echo "Timeout:     ${TIMEOUT}s"
    echo ""

    # Run all tests
    test_api_connectivity
    test_frontend_connectivity
    test_detailed_health
    test_ssl_certificate
    test_https_redirect
    test_security_headers
    test_cors_headers
    test_no_sensitive_headers
    test_authentication
    test_response_times
    test_database_connectivity
    test_cdn_caching
    test_error_handling
    test_logging_configured
    test_backup_configuration

    # Print summary and exit with appropriate code
    print_summary
    exit $?
}

# Run main function
main
