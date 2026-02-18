
### Step 3: Update Django Settings

The "Unknown command: collectstatic" error occurs because `django.contrib.staticfiles` is missing from INSTALLED_APPS.

**What was changed**:
```python
# BEFORE (missing staticfiles)
INSTALLED_APPS = [
    'django.contrib.contenttypes',
    'django.contrib.auth',
    'rest_framework',
    # ...
]

# AFTER (with staticfiles)
INSTALLED_APPS = [
    'django.contrib.contenttypes',
    'django.contrib.auth',
    'django.contrib.staticfiles',  # ← ADDED
    'rest_framework',
    # ...
]
```

**Also added at end of settings.py**:
```python
# Static files configuration
STATIC_URL = '/static/'
STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')
STATICFILES_DIRS = [
    os.path.join(BASE_DIR, 'static'),
]
```

**Why this works**:
- `django.contrib.staticfiles` = Django app that provides `collectstatic` command
- `STATIC_URL` = URL path for serving static files
- `STATIC_ROOT` = Directory where `collectstatic` collects files
- `STATICFILES_DIRS` = Additional directories to collect from

**Verification**:
```bash
# File should now contain the new configuration
grep -A 3 "STATIC_URL" /Users/srikanthsamudrala/SupportSystemTickect/backend/support_system/settings.py
```

---

## 4. BEST PRACTICES TO AVOID ROOT-OWNED FILES

### Problem: Why Docker Creates Root-Owned Files

When Docker container runs as root (UID 0):
```dockerfile
FROM python:3.11-slim
# ↓ All commands run as root by default
RUN pip install -r requirements.txt
COPY . .
# ↓ Files/dirs created have UID 0:0 (root:root)
RUN mkdir -p /app/logs
```

When volume is mounted, files end up root-owned on macOS host.

### Solution: Run Container as Non-Root User

**Update `backend/Dockerfile`** to create and use a non-root user:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Create non-root user (important for security + permissions)
RUN useradd -m -u 1000 appuser && \
    chown -R appuser:appuser /app

# Install dependencies as root (need privilege)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Switch to non-root user for everything else
USER appuser

# Copy code (owned by appuser now)
COPY --chown=appuser:appuser . .

# Make entrypoint executable
RUN chmod +x entrypoint.sh

EXPOSE 8000

ENTRYPOINT ["./entrypoint.sh"]
```

**Why this works**:
- `useradd` = Create user with UID 1000 (non-root)
- `USER appuser` = All subsequent commands run as this user
- `--chown=appuser:appuser` = Copied files owned by appuser
- **Files on macOS host** = Owned by your user (501), not root

**This should be applied to frontend too**:
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Create non-root user
RUN adduser -D -u 1000 appuser

# Install dependencies as root
COPY package.json package-lock.json* ./
RUN npm install

# Switch to non-root
USER appuser

COPY --chown=appuser:appuser . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
```

---

## 5. COMPLETE REBUILD COMMANDS

Run these in order to verify all fixes work:

### Step 1: Clean Environment
```bash
cd /Users/srikanthsamudrala/SupportSystemTickect

# Stop all services
docker compose down

# Remove all volumes (clean database)
docker volume rm support_system_postgres_data 2>/dev/null || true

# Remove dangling containers/images
docker system prune -f

# Verify clean state
docker compose ps
docker volume ls | grep support
```

**Expected output**:
- No containers running
- No support_system volume exists
- System is clean

### Step 2: Fix Host Permissions
```bash
# Fix backend ownership
sudo chown -R $(id -u):$(id -g) /Users/srikanthsamudrala/SupportSystemTickect/backend

# Fix frontend ownership
sudo chown -R $(id -u):$(id -g) /Users/srikanthsamudrala/SupportSystemTickect/frontend

# Fix permissions
chmod -R u+rw /Users/srikanthsamudrala/SupportSystemTickect/backend
chmod -R u+rw /Users/srikanthsamudrala/SupportSystemTickect/frontend

# Make directories traversable
find /Users/srikanthsamudrala/SupportSystemTickect/backend -type d -exec chmod u+x {} \;
find /Users/srikanthsamudrala/SupportSystemTickect/frontend -type d -exec chmod u+x {} \;

# Make scripts executable
chmod +x /Users/srikanthsamudrala/SupportSystemTickect/backend/entrypoint.sh

# Verify (all your username, not root)
ls -la /Users/srikanthsamudrala/SupportSystemTickect/backend/support_system/settings.py
```

**Expected output**:
```
-rw-r--r-- 1 srikanthsamudrala staff 2689 Feb 18 12:15 settings.py
                                          ↑ Your username
```

### Step 3: Rebuild Docker Images
```bash
# Build with no cache (forces complete rebuild)
docker compose build --no-cache

# This should:
# ✅ Build backend image
# ✅ Build frontend image
# ✅ Run RUN chmod +x entrypoint.sh
# ✅ Install all dependencies
```

**Expected output**:
```
[+] Building 45.3s (22/22) FINISHED
 => [backend internal] load build context
 => [backend] COPY . .
 => [backend] RUN chmod +x entrypoint.sh
 => [frontend internal] load build context
 => ...
Successfully built ...
```

### Step 4: Verify Startup
```bash
# Start all services
docker compose up --build

# Wait for output like:
# postgres_1  | database system is ready to accept connections
# backend_1   | PostgreSQL is ready!
# backend_1   | Running migrations...
# backend_1   | Applying tickets.0001_initial...
# backend_1   | Collecting static files...
# backend_1   | Starting Django server...
# frontend_1  | VITE v5.0.8  ready in ...
```

**Key indicators of success**:
- ✅ PostgreSQL health check passes (no errors)
- ✅ Backend waits for PostgreSQL (psycopg2 connection)
- ✅ Migrations run without error
- ✅ `collectstatic` command works (no "Unknown command" error)
- ✅ Gunicorn starts successfully
- ✅ Frontend Vite dev server starts

### Step 5: Test Everything
```bash
# In another terminal, test API
curl -X GET http://localhost:8000/api/tickets/

# Should return empty list (or auth error if needed)
# NOT: "Unknown command: collectstatic"
# NOT: permission denied errors

# Check frontend
open http://localhost:3000

# Should load React app, no errors in console
```

### If Still Have Issues - Debug Commands

```bash
# Check backend logs
docker compose logs backend

# Check for permission errors in container
docker compose exec backend ls -la /app/

# Check if entrypoint is executable in container
docker compose exec backend test -x ./entrypoint.sh && echo "Executable" || echo "NOT executable"

# Check Django version (verify staticfiles app)
docker compose exec backend python -c "import django; print(django.VERSION)"

# Test collectstatic directly
docker compose exec backend python manage.py collectstatic --dry-run

# Check database connection
docker compose exec backend python manage.py dbshell
```

---

## 6. SUMMARY OF FIXES APPLIED

### Files Modified
| File | Change | Reason |
|------|--------|--------|
| `backend/support_system/settings.py` | Added `django.contrib.staticfiles` to INSTALLED_APPS | Enable collectstatic command |
| `backend/support_system/settings.py` | Added STATIC_URL, STATIC_ROOT, STATICFILES_DIRS | Configure static file handling |
| `backend/static/` | Created directory | Where development static files go |

### Host Machine Changes
| Action | Command | Result |
|--------|---------|--------|
| Fix ownership | `sudo chown -R $(id -u):$(id -g)` | Files owned by your user, not root |
| Fix permissions | `chmod -R u+rw` | You can read/write files |
| Fix traversal | `chmod u+x` on directories | You can access subdirectories |
| Make script executable | `chmod +x entrypoint.sh` | Container can run startup script |

### Docker Changes
| Layer | Change | Benefit |
|-------|--------|---------|
| Build cache | `docker compose build --no-cache` | Forces fresh build, picks up permission fixes |
| Volume | Named volume (postgres_data) | Clean database, no root-owned files |

---

## 7. PREVENTING FUTURE ISSUES

### Docker Compose Best Practice
```bash
# Always use named volumes, NOT bind mounts
# ✅ GOOD
volumes:
  postgres_data:  # Named volume

# ❌ BAD (creates root-owned files)
volumes:
  - ./data:/var/lib/postgresql/data  # Bind mount
```

### Dockerfile Best Practice
```dockerfile
# ✅ GOOD - non-root user
FROM python:3.11-slim
RUN useradd -m -u 1000 appuser
USER appuser
COPY --chown=appuser:appuser . .

# ❌ BAD - runs as root
FROM python:3.11-slim
COPY . .
# No USER specified = runs as root
```

### Development Workflow
```bash
# ✅ GOOD - files owned by you
sudo chown -R $(id -u):$(id -g) ./backend
# Now you can edit files directly

# ❌ BAD - creates more permission issues
# Editing files without fixing ownership
# = More root-owned files
```

---

## 8. VERIFICATION CHECKLIST

After applying all fixes, verify:

- [ ] `ls -la backend/support_system/settings.py` shows your username (not root)
- [ ] `cat backend/support_system/settings.py | grep STATIC_URL` returns a line
- [ ] `docker compose build --no-cache` completes without errors
- [ ] `docker compose up` starts all services without permission errors
- [ ] Backend logs show "PostgreSQL is ready!" (psycopg2 connection works)
- [ ] Backend logs show "Collecting static files..." (collectstatic works)
- [ ] Backend logs show "Starting Django server..." (Gunicorn starts)
- [ ] `curl http://localhost:8000/api/tickets/` returns JSON response
- [ ] `open http://localhost:3000` shows React app loading
- [ ] No "Unknown command: collectstatic" errors
- [ ] No "permission denied" errors in any logs

---

## Quick Reference Commands

```bash
# Full cleanup & rebuild
docker compose down && docker volume rm support_system_postgres_data 2>/dev/null || true
sudo chown -R $(id -u):$(id -g) backend frontend
chmod -R u+rw backend frontend
find backend -type d -exec chmod u+x {} \;
find frontend -type d -exec chmod u+x {} \;
chmod +x backend/entrypoint.sh
docker compose build --no-cache
docker compose up

# Test API
curl http://localhost:8000/api/tickets/

# View logs
docker compose logs -f backend
```

---

**Status**: All fixes applied ✅
**Ready to rebuild**: YES ✅
**Expected result**: System runs without permission or static file errors ✅
