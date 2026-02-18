# Quick Reference Guide

## 🚀 Start Here

```bash
cd /Users/srikanthsamudrala/SupportSystemTickect
docker-compose up --build
```

Open http://localhost:3000

## 📋 What's Running

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:3000 | React UI |
| Backend | http://localhost:8000 | Django API |
| Database | localhost:5432 | PostgreSQL |

## 🔑 Key Features

### 1. Create Tickets
- Title, description, category, priority
- Auto-classify via OpenAI (if key configured)
- Submit without page reload

### 2. Manage Tickets
- Filter by category, priority, status
- Search in title & description
- Update status inline
- View creation timestamp

### 3. Dashboard Stats
- Total tickets count
- Open tickets count
- Average tickets per day
- Breakdown by priority
- Breakdown by category

## 🛠️ API Endpoints

```
POST   /api/tickets/           Create ticket
GET    /api/tickets/           List tickets (with filters)
PATCH  /api/tickets/{id}/      Update ticket
GET    /api/tickets/stats/     Get statistics
POST   /api/tickets/classify/  AI classification
```

## 🔌 OpenAI Setup (Optional)

1. Get key from https://platform.openai.com/api-keys
2. Edit `.env`: `OPENAI_API_KEY=sk-...`
3. Restart: `docker-compose restart backend`
4. Test: Frontend form auto-classify button

## 🐛 Troubleshooting

```bash
# Check services running
docker-compose ps

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres

# Restart all
docker-compose restart

# Full reset
docker-compose down -v && docker-compose up --build

# Database access
docker exec -it support_db psql -U postgres -d tickets_db
```

## 📁 Key Files

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Service configuration |
| `.env` | Environment variables |
| `backend/tickets/models.py` | Database schema |
| `backend/tickets/views.py` | API logic |
| `frontend/src/App.jsx` | Main React component |
| `frontend/src/api.js` | API client |

## ✅ Verification

### Backend working?
```bash
curl http://localhost:8000/api/tickets/
```

### Database ready?
```bash
docker exec support_db psql -U postgres -d tickets_db -c "SELECT COUNT(*) FROM tickets_ticket;"
```

### Frontend loading?
Open http://localhost:3000 in browser

## 🎯 Common Tasks

**Reset database:**
```bash
docker-compose down -v
docker-compose up --build
```

**View all tickets:**
```bash
curl http://localhost:8000/api/tickets/?limit=100
```

**Create test ticket:**
```bash
curl -X POST http://localhost:8000/api/tickets/ \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","description":"Test ticket","category":"general","priority":"low"}'
```

**Check migrations:**
```bash
docker exec support_backend python manage.py showmigrations
```

## 📚 Documentation

- **Full docs**: See README.md
- **Deployment guide**: See DEPLOYMENT.md
- **Code comments**: In source files

## 🎨 UI/UX Features

- ✅ Responsive design (mobile/tablet/desktop)
- ✅ Color-coded priority badges
- ✅ Loading states and spinners
- ✅ Error messages and validation
- ✅ Success notifications
- ✅ Character counter for inputs
- ✅ Auto-refresh on ticket creation

## 💾 Data Persistence

- Tickets stored in PostgreSQL
- Data persists after container restart
- Use `docker-compose down -v` to reset

## 🔒 Default Credentials

```
Database:
  User: postgres
  Password: postgres
  DB: tickets_db
```

Change in production!

---

**For detailed information, see README.md and DEPLOYMENT.md**
