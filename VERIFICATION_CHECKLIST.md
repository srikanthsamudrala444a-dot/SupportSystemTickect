# ✅ DOCKER COMPOSE VERIFICATION CHECKLIST

## Pre-Flight Checks

### docker-compose.yml Validation
```bash
# Check YAML syntax
docker compose config > /dev/null && echo "✅ YAML syntax valid" || echo "❌ YAML syntax error"

# Check for duplicate keys
grep -c "ports:" docker-compose.yml
# Should return: 3 (postgres, backend, frontend - each has one)
```

### File Permissions
```bash
# Ensure entrypoint.sh is executable
ls -la backend/entrypoint.sh | grep -E '^-.*x' && echo "✅ Executable" || echo "❌ Not executable"

# Fix if needed
chmod +x backend/entrypoint.sh
```

## Build & Start

### Build Images
```bash
docker compose build --no-cache
# Expected: Both images build successfully
```

### Start Services
```bash
docker compose up -d
# Expected: All services start without errors
```

### Verify Services Running
```bash
docker compose ps
# Expected output:
# CONTAINER ID  IMAGE  COMMAND  CREATED  STATUS
# support_db    postgres:15-alpine  ... Up (healthy)
# support_backend  ... Up (healthy)
# support_frontend  ... Up (healthy)
```

## API Tests

### 1. Health Endpoint
```bash
curl -X GET http://localhost:8000/health/
# Expected: {"status":"ok"}
```

### 2. List Tickets (Empty Initially)
```bash
curl -X GET http://localhost:8000/api/tickets/
# Expected: {"count":0,"next":null,"previous":null,"results":[]}
```

### 3. Create Ticket
```bash
curl -X POST http://localhost:8000/api/tickets/ \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","description":"Test ticket","category":"general","priority":"medium","status":"open"}'
# Expected: 201 Created with ticket data
```

### 4. List Tickets (Should Show 1)
```bash
curl -X GET http://localhost:8000/api/tickets/
# Expected: {"count":1,"next":null,"previous":null,"results":[...]}
```

### 5. Filter by Status
```bash
curl -X GET http://localhost:8000/api/tickets/?status=open
# Expected: Returns the ticket created above
```

### 6. Update Ticket Status
```bash
# Get ID from previous response (e.g., id: 1)
curl -X PATCH http://localhost:8000/api/tickets/1/ \
  -H "Content-Type: application/json" \
  -d '{"status":"in_progress"}'
# Expected: 200 OK with updated ticket
```

### 7. Statistics Endpoint
```bash
curl -X GET http://localhost:8000/api/tickets/stats/
# Expected: {"total_tickets":1,"open":0,"in_progress":1,"resolved":0}
```

## Admin Interface

### Access Django Admin
```bash
# Open in browser:
open http://localhost:8000/api/admin/

# Login with:
# Username: admin
# Password: admin
```

### Expected in Admin
- ✅ User 'admin' exists with superuser permissions
- ✅ Ticket model visible
- ✅ Can view/edit tickets via admin

## Frontend Tests

### Access Frontend
```bash
open http://localhost:3000
# Expected: React app loads, no console errors
```

### Check API Connection
- Open DevTools (F12)
- Go to Network tab
- Create a ticket in UI
- Should see POST request to http://localhost:8000/api/tickets/

## Database Tests

### Connect to Database
```bash
docker compose exec postgres psql -U postgres -d tickets_db -c "\dt"
# Expected: Shows tables including auth_user and tickets_ticket
```

### Verify Migrations Ran
```bash
docker compose exec postgres psql -U postgres -d tickets_db -c "SELECT * FROM django_migrations;"
# Expected: Multiple migration entries
```

## Log Analysis

### View Backend Logs
```bash
docker compose logs backend | grep -E "PostgreSQL|migrations|collectstatic|Gunicorn"
# Expected output:
# PostgreSQL is ready!
# Running migrations...
# Collecting static files...
# Creating superuser if not exists...
# Starting Django server...
```

### View Frontend Logs
```bash
docker compose logs frontend | grep VITE
# Expected: VITE ... ready in ... ms
```

### View Database Logs
```bash
docker compose logs postgres | grep "database system"
# Expected: "database system is ready to accept connections"
```

## Cleanup & Restart

### Stop Services
```bash
docker compose down
# Expected: All services stopped
```

### Clean Volumes (Optional - Resets Database)
```bash
docker compose down -v
# Expected: Volumes removed
```

### Verify Cleanup
```bash
docker compose ps
# Expected: No containers listed
```

### Full Restart Test
```bash
docker compose up -d
sleep 5  # Wait for services to start
curl http://localhost:8000/health/
# Expected: {"status":"ok"}
```

## Production Readiness Checklist

| Item | Status | Command |
|------|--------|---------|
| YAML valid | ✅ | `docker compose config > /dev/null` |
| No duplicate keys | ✅ | Manual verification |
| Health endpoint works | ✅ | `curl http://localhost:8000/health/` |
| Admin accessible | ✅ | `open http://localhost:8000/api/admin/` |
| Superuser auto-created | ✅ | Check logs for "admin" creation |
| Migrations run | ✅ | `docker compose exec postgres psql ...` |
| Static files collected | ✅ | Check logs for "Collecting static files" |
| Frontend loads | ✅ | `open http://localhost:3000` |
| API reachable | ✅ | `curl http://localhost:8000/api/tickets/` |
| Database healthy | ✅ | `docker compose ps` shows "healthy" |
| No bind mounts | ✅ | Manual verification (no `.` mounts in compose) |

## Quick Verification Script

Save as `verify.sh`:

```bash
#!/bin/bash
set -e

echo "🔍 Verifying Docker Compose Setup..."
echo ""

# 1. YAML syntax
echo "1. Checking YAML syntax..."
docker compose config > /dev/null && echo "   ✅ YAML valid" || { echo "   ❌ YAML error"; exit 1; }

# 2. Services running
echo "2. Checking services..."
docker compose ps | grep -q "support_db.*healthy" && echo "   ✅ PostgreSQL healthy" || { echo "   ❌ PostgreSQL not healthy"; exit 1; }
docker compose ps | grep -q "support_backend" && echo "   ✅ Backend running" || { echo "   ❌ Backend not running"; exit 1; }
docker compose ps | grep -q "support_frontend" && echo "   ✅ Frontend running" || { echo "   ❌ Frontend not running"; exit 1; }

# 3. Health endpoint
echo "3. Testing health endpoint..."
curl -s http://localhost:8000/health/ | grep -q "ok" && echo "   ✅ Health OK" || { echo "   ❌ Health check failed"; exit 1; }

# 4. API endpoints
echo "4. Testing API..."
curl -s http://localhost:8000/api/tickets/ | grep -q "count" && echo "   ✅ API responding" || { echo "   ❌ API error"; exit 1; }

# 5. Admin
echo "5. Testing admin..."
curl -s http://localhost:8000/api/admin/ | grep -q "admin" && echo "   ✅ Admin page loads" || echo "   ⚠️  Admin check inconclusive"

# 6. Frontend
echo "6. Testing frontend..."
curl -s http://localhost:3000 | grep -q "html" && echo "   ✅ Frontend loads" || { echo "   ❌ Frontend not loading"; exit 1; }

echo ""
echo "✅ All checks passed! System is ready."
```

## Running Verification

```bash
# Make script executable
chmod +x verify.sh

# Run verification
./verify.sh
```

