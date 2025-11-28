#!/bin/bash
# ModuTrack - Complete Setup Script
# Run this script to set up the entire project

echo "╔════════════════════════════════════════════════════╗"
echo "║       ModuTrack - Setup Script                    ║"
echo "║   Satellite Hardware Control Dashboard            ║"
echo "╚════════════════════════════════════════════════════╝"
echo ""

# Check Node.js installation
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✓ Node.js $(node -v) found"

# Check npm installation
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✓ npm $(npm -v) found"
echo ""

# Setup Backend
echo "Setting up Backend..."
cd backend
echo "Installing backend dependencies..."
npm install

if [ ! -f .env ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please update backend/.env with your configuration"
fi

cd ..
echo "✓ Backend setup complete"
echo ""

# Setup Frontend
echo "Setting up Frontend..."
cd frontend
echo "Installing frontend dependencies..."
npm install

if [ ! -f .env ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please update frontend/.env with your configuration"
fi

cd ..
echo "✓ Frontend setup complete"
echo ""

echo "╔════════════════════════════════════════════════════╗"
echo "║            Setup Complete!                        ║"
echo "╚════════════════════════════════════════════════════╝"
echo ""
echo "Next steps:"
echo "1. Update configuration files:"
echo "   - backend/.env"
echo "   - frontend/.env"
echo ""
echo "2. Start MongoDB (in a new terminal):"
echo "   mongod"
echo ""
echo "3. Start backend (in a new terminal):"
echo "   cd backend && npm run dev"
echo ""
echo "4. Start frontend (in a new terminal):"
echo "   cd frontend && npm start"
echo ""
echo "5. Open browser: http://localhost:3000"
echo ""
echo "Demo credentials:"
echo "  Email: demo@modutrack.com"
echo "  Password: demo123"
echo ""
