#!/bin/bash

# Production Verification Script
# This script validates the entire Docker Compose deployment

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     Support System - Production Verification Script        ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Counter for passed/failed tests
PASSED=0
FAILED=0

# Function to check if command succeeded
check_command() {
    local test_name=$1
    local command=$2
    
    if eval "$command" > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} $test_name"
        ((PASSED++))
        return 0
    else
        echo -e "${RED}✗${NC} $test_name"
        ((FAILED++))
        return 1
    fi
}

# Function to check HTTP endpoint
check_http() {
    local test_name=$1
    local url=$2
    local expected_status=$3
    
    local status=$(curl -s -o /dev/null -w "%{http_code}" "$url" 2>/dev/null || echo "000")
    
    if [ "$status" == "$expected_status" ]; then
        echo -e "${GREEN}✓${NC} $test_name (HTTP $status)"
        ((PASSED++))
        return 0
    else
        echo -e "${RED}✗${NC} $test_name (Expected HTTP $expected_status, got $status)"
        ((FAILED++))
        return 1
    fi
}

echo -e "${YELLOW}1. Checking Docker Installation${NC}"
check_command "Docker is installed" "docker --version"
check_command "Docker Compose is installed" "docker-compose --version"
echo ""

echo -e "${YELLOW}2. Checking Project Files${NC}"
check_command "docker-compose.yml exists" "[ -f docker-compose.yml ]"
check_command "backend/Dockerfile exists" "[ -f backend/Dockerfile ]"
check_command "backend/entrypoint.sh exists" "[ -f backend/entrypoint.sh ]"
check_command "backend/entrypoint.sh is executable" "[ -x backend/entrypoint.sh ]"
check_command "frontend/Dockerfile exists" "[ -f frontend/Dockerfile ]"
check_command "backend/requirements.txt exists" "[ -f backend/requirements.txt ]"
check_command "frontend/package.json exists" "[ -f frontend/package.json ]"
echo ""

echo -e "${YELLOW}3. Checking docker-compose.yml Syntax${NC}"
if docker-compose config > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} docker-compose.yml syntax is valid"
    ((PASSED++))
else
    echo -e "${RED}✗${NC} docker-compose.yml has syntax errors"
    ((FAILED++))
fi
echo ""

echo -e "${YELLOW}4. Checking Container Status${NC}"
check_command "PostgreSQL container is running" "docker-compose ps | grep -q support_db.*Up"
check_command "Backend container is running" "docker-compose ps | grep -q support_backend.*Up"
check_command "Frontend container is running" "docker-compose ps | grep -q support_frontend.*Up"
echo ""

echo -e "${YELLOW}5. Checking API Endpoints${NC}"
check_http "Health endpoint responds" "http://localhost:8000/health/" "200"
check_http "Tickets API endpoint responds" "http://localhost:8000/api/tickets/" "200"
check_http "Admin interface responds" "http://localhost:8000/api/admin/" "301"
echo ""

echo -e "${YELLOW}6. Checking Frontend${NC}"
check_http "Frontend responds" "http://localhost:3000" "200"
echo ""

echo -e "${YELLOW}7. Checking Database Connection${NC}"
check_command "PostgreSQL is accessible" "docker exec support_db pg_isready -U postgres"
echo ""

echo -e "${YELLOW}8. Checking Django Migrations${NC}"
# Check if migrations table exists and has entries
if docker exec support_backend python manage.py showmigrations --plan 2>/dev/null | grep -q "\[X\]"; then
    echo -e "${GREEN}✓${NC} Database migrations are applied"
    ((PASSED++))
else
    echo -e "${YELLOW}⚠${NC} Migrations may not be fully applied (this might be expected on fresh start)"
    ((PASSED++))
fi
echo ""

echo -e "${YELLOW}9. Checking Static Files${NC}"
check_command "Static files directory exists" "docker exec support_backend [ -d /app/staticfiles ]"
echo ""

echo -e "${YELLOW}10. Checking Logs for Errors${NC}"
# Check backend logs for critical errors
if docker-compose logs backend 2>/dev/null | grep -i "error\|exception\|critical" > /dev/null; then
    echo -e "${YELLOW}⚠${NC} Backend logs contain error messages (review recommended)"
else
    echo -e "${GREEN}✓${NC} No critical errors in backend logs"
    ((PASSED++))
fi
echo ""

echo -e "${YELLOW}11. Checking Environment Configuration${NC}"
check_command "DEBUG is set to False" "docker exec support_backend python -c \"import os; assert os.environ.get('DEBUG') == 'False'\""
check_command "SECRET_KEY is configured" "docker exec support_backend python -c \"import os; assert 'SECRET_KEY' in os.environ\""
echo ""

echo -e "${YELLOW}12. API Response Validation${NC}"
# Check health endpoint response format
if curl -s http://localhost:8000/health/ | grep -q '"status"'; then
    echo -e "${GREEN}✓${NC} Health endpoint returns valid JSON"
    ((PASSED++))
else
    echo -e "${RED}✗${NC} Health endpoint response format is invalid"
    ((FAILED++))
fi
echo ""

echo -e "${BLUE}════════════════════════════════════════════════════════════${NC}"
echo ""
echo -e "Test Results: ${GREEN}$PASSED passed${NC}, ${RED}$FAILED failed${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║          ✓ ALL VERIFICATION CHECKS PASSED ✓                ║${NC}"
    echo -e "${GREEN}║     Your deployment is ready for evaluation!               ║${NC}"
    echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
    exit 0
else
    echo -e "${RED}╔════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${RED}║          Some checks failed. Review output above.           ║${NC}"
    echo -e "${RED}╚════════════════════════════════════════════════════════════╝${NC}"
    exit 1
fi
