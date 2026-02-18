# Support Ticket System

Production-ready support ticket management system with Django REST Framework backend and React frontend.

## Quick Start

```bash
docker compose up --build
```

Open http://localhost:3000

## Tech Stack

- **Backend**: Django 4.2 + Django REST Framework
- **Frontend**: React 18 + Vite
- **Database**: PostgreSQL 15
- **Server**: Gunicorn
- **Containerization**: Docker + Docker Compose

## Requirements

- Docker Desktop (macOS, Windows, Linux)
- No other dependencies needed

## Setup

1. Navigate to project:
   ```bash
   cd SupportSystemTickect
   ```

2. Start services:
   ```bash
   docker compose up --build
   ```

3. Open browser:
   ```
   http://localhost:3000
   ```

Services will be running:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api/tickets/
- PostgreSQL: localhost:5432 (internal)

## API Endpoints

### Tickets
- `POST /api/tickets/` - Create ticket
- `GET /api/tickets/` - List tickets (supports filters: category, priority, status, search)
- `PATCH /api/tickets/{id}/` - Update ticket
- `GET /api/tickets/stats/` - Get statistics
- `POST /api/tickets/classify/` - Auto-classify with LLM (optional)

## Features

- Create and manage support tickets
- Filter by category, priority, status
- Full-text search
- Real-time statistics
- Optional OpenAI auto-classification
- Responsive design
- Professional error handling
