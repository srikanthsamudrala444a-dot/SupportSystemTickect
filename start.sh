#!/bin/bash
# Support Ticket System - Quick Start Guide
# macOS with Docker Desktop

echo "=========================================="
echo "Support Ticket System - Quick Start"
echo "=========================================="
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop."
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Navigate to project directory
cd "$(dirname "$0")" || exit 1
echo "📁 Project directory: $(pwd)"
echo ""

# Build and start containers
echo "🚀 Starting Support Ticket System..."
echo ""
echo "Building images and starting containers..."
echo "(First run may take 2-3 minutes)"
echo ""

docker compose up --build

echo ""
echo "=========================================="
echo "Support Ticket System is running!"
echo "=========================================="
echo ""
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend API: http://localhost:8000/api/tickets/"
echo "🗄️  Database: PostgreSQL (internal, localhost:5432)"
echo ""
echo "Press Ctrl+C to stop services"
echo ""
