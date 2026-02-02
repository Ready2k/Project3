#!/bin/bash

# Project AAA - React Start Script
# This script starts both the FastAPI backend and the new React frontend.

# Kill any existing processes on ports 8000 and 3000
echo "🧹 Cleaning up ports..."
lsof -ti:8000 | xargs kill -9 2>/dev/null
lsof -ti:3000 | xargs kill -9 2>/dev/null

echo "🚀 Starting Project AAA (React Version)..."

# Start FastAPI Backend
echo "Backend: Starting on http://localhost:8000..."
cd Project3
python3 -m uvicorn app.api:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

# Wait for backend to be ready
sleep 5

# Start React Frontend
echo "Frontend: Starting on http://localhost:3000..."
cd ../frontend-react
npm run dev -- --port 3000 &
FRONTEND_PID=$!

echo "✨ Services started!"
echo "🔗 Backend API: http://localhost:8000"
echo "🔗 React UI:   http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop all services."

# Handle termination
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT TERM
wait
