# 🚀 QUICK REFERENCE CARD

## 📋 5-Minute Quick Start

```bash
# 1. Navigate to project
cd /Users/srikanthsamudrala/SupportSystemTickect

# 2. Build and start everything
docker-compose up -d --build

# 3. Wait for initialization
sleep 15

# 4. Verify everything works
bash verify_production.sh

# 5. Access services
# Frontend: http://localhost:3000
# API: http://localhost:8000/api/tickets/
# Admin: http://localhost:8000/api/admin/ (admin/admin)
# Health: http://localhost:8000/health/
```

---

## 🔗 API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/health/` | GET | Health check → `{"status":"ok"}` |
| `/api/tickets/` | GET | List all tickets |
| `/api/tickets/` | POST | Create new ticket |
| `/api/tickets/{id}/` | GET | Get ticket details |
| `/api/tickets/{id}/` | PUT | Update ticket |
| `/api/tickets/{id}/` | DELETE | Delete ticket |
| `/api/tickets/stats/` | GET | Get statistics |
| `/api/admin/` | ANY | Django admin panel |

---

## 🧪 Testing Commands

```bash
# Health check
curl http://localhost:8000/health/

# List tickets
curl http://localhost:8000/api/tickets/

# Create ticket
curl -X POST http://localhost:8000/api/tickets/ \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","description":"Test ticket","priority":"medium","category":"technical"}'

# Check container status
docker-compose ps

# View logs
docker-compose logs -f backend      # Backend logs
docker-compose logs -f frontend     # Frontend logs
docker-compose logs -f postgres     # Database logs

# Access database
docker exec support_db psql -U postgres -d tickets_db

# Stop everything
docker-compose down
```

---

## 📊 Service Ports

| Service | Port | URL | Status |
|---------|------|-----|--------|
| PostgreSQL | 5432 | localhost:5432 | Database |
| Django API | 8000 | http://localhost:8000 | Backend API |
| React App | 3000 | http://localhost:3000 | Frontend |

---

## 👤 Default Credentials

| Service | Username | Password |
|---------|----------|----------|
| Django Admin | admin | admin |
| PostgreSQL | postgres | postgres |

⚠️ **CHANGE THESE IN PRODUCTION**

---

## 📚 Documentation

| Document | Purpose | Read Time |
|----------|---------|-----------|
| PRODUCTION_DEPLOYMENT_COMPLETE_PACKAGE.md | Overview & quick start | 5 min |
| PRODUCTION_DEPLOYMENT_SUMMARY.md | Detailed summary | 10 min |
| DEPLOYMENT_GUIDE.md | Full deployment guide | 15 min |
| PRODUCTION_VALIDATION.md | Validation checklist | 10 min |
| CORRECTED_FILES_REFERENCE.md | All config files | 10 min |

---

## ✅ Verification Checklist

- [ ] Docker installed
- [ ] Docker Compose installed
- [ ] Run: `docker-compose up -d --build`
- [ ] Wait 15 seconds
- [ ] Run: `bash verify_production.sh`
- [ ] All tests pass (green checkmarks)
- [ ] Visit http://localhost:3000
- [ ] Visit http://localhost:8000/api/admin/ (admin/admin)
- [ ] Run: `curl http://localhost:8000/health/`

---

## 🐛 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| Containers won't start | `docker-compose logs backend` |
| DB connection error | `docker exec support_db pg_isready -U postgres` |
| Frontend can't reach API | Check VITE_API_URL and CORS config |
| Port in use | `lsof -i :8000` then kill the process |
| Forgot superuser password | Delete postgres_data volume and restart |

---

## 🔄 Docker Compose Cheatsheet

```bash
# Start everything
docker-compose up -d --build

# View status
docker-compose ps

# View logs
docker-compose logs -f
docker-compose logs backend

# Stop everything (keep volumes)
docker-compose down

# Stop everything (remove volumes)
docker-compose down -v

# Restart specific service
docker-compose restart backend

# Rebuild specific service
docker-compose build backend

# Execute command in container
docker exec support_backend python manage.py createsuperuser

# View resource usage
docker stats

# Remove unused images
docker image prune -a
```

---

## 🎯 Common Tasks

### View Backend Logs
```bash
docker-compose logs -f backend
```

### Create New Superuser
```bash
docker exec support_backend python manage.py createsuperuser
```

### Run Database Migrations
```bash
docker exec support_backend python manage.py migrate
```

### Collect Static Files
```bash
docker exec support_backend python manage.py collectstatic --noinput
```

### Access Database CLI
```bash
docker exec -it support_db psql -U postgres -d tickets_db
```

### Backup Database
```bash
docker exec support_db pg_dump -U postgres tickets_db > backup.sql
```

### Restore Database
```bash
docker exec -i support_db psql -U postgres tickets_db < backup.sql
```

---

## 🌐 Environment Configuration

### Override with .env File
Create `.env` in project root:
```env
SECRET_KEY=your-production-secret-key
DB_PASSWORD=your-secure-password
ALLOWED_HOSTS=your-domain.com
CORS_ALLOWED_ORIGINS=https://your-domain.com
OPENAI_API_KEY=sk-...
```

Then run:
```bash
docker-compose up -d --build
```

---

## 📈 System Architecture

```
┌─────────────────────────────────────────────────┐
│         Docker Compose Network                  │
├─────────────────────────────────────────────────┤
│                                                 │
│  [React Frontend]  →  [Django API]  →  [PostgreSQL]
│   :3000             :8000              :5432
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## ✨ Key Features

✅ PostgreSQL 15 with persistent storage  
✅ Django with Gunicorn (4 workers)  
✅ React frontend with Vite  
✅ Health check endpoint  
✅ Auto-migrations on startup  
✅ Auto-static files collection  
✅ Auto-superuser creation  
✅ CORS properly configured  
✅ Production-hardened (DEBUG=False)  
✅ Comprehensive documentation  

---

## 🎉 Status

```
🟢 PostgreSQL    - Running
🟢 Django API    - Running
🟢 React App     - Running
🟢 Health Check  - OK
🟢 Documentation - Complete
🟢 Ready for Production
```

---

## 📞 Need Help?

1. Check logs: `docker-compose logs -f`
2. Run verification: `bash verify_production.sh`
3. Review DEPLOYMENT_GUIDE.md for troubleshooting
4. Check PRODUCTION_VALIDATION.md for detailed info

---

**🚀 You're ready to deploy!**

Start with:
```bash
docker-compose up -d --build
```

Then verify with:
```bash
bash verify_production.sh
```

---

*Quick Reference Card v1.0*  
*Status: ✅ Production Ready*
