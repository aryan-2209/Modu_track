# ModuTrack - Complete Setup Script (Windows)
# Run this script to set up the entire project

Write-Host "╔════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║       ModuTrack - Setup Script                    ║" -ForegroundColor Cyan
Write-Host "║   Satellite Hardware Control Dashboard            ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Check Node.js installation
try {
    $nodeVersion = node -v
    Write-Host "✓ Node.js $nodeVersion found" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    exit 1
}

# Check npm installation
try {
    $npmVersion = npm -v
    Write-Host "✓ npm $npmVersion found" -ForegroundColor Green
} catch {
    Write-Host "❌ npm is not installed. Please install npm first." -ForegroundColor Red
    exit 1
}

Write-Host ""

# Setup Backend
Write-Host "Setting up Backend..." -ForegroundColor Yellow
Set-Location backend
Write-Host "Installing backend dependencies..." -ForegroundColor Gray
npm install

if (-not (Test-Path ".env")) {
    Write-Host "Creating .env file..." -ForegroundColor Gray
    Copy-Item .env.example .env
    Write-Host "⚠️  Please update backend\.env with your configuration" -ForegroundColor Yellow
}

Set-Location ..
Write-Host "✓ Backend setup complete" -ForegroundColor Green
Write-Host ""

# Setup Frontend
Write-Host "Setting up Frontend..." -ForegroundColor Yellow
Set-Location frontend
Write-Host "Installing frontend dependencies..." -ForegroundColor Gray
npm install

if (-not (Test-Path ".env")) {
    Write-Host "Creating .env file..." -ForegroundColor Gray
    Copy-Item .env.example .env
    Write-Host "⚠️  Please update frontend\.env with your configuration" -ForegroundColor Yellow
}

Set-Location ..
Write-Host "✓ Frontend setup complete" -ForegroundColor Green
Write-Host ""

Write-Host "╔════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║            Setup Complete!                        ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Green
Write-Host "1. Update configuration files:" -ForegroundColor Gray
Write-Host "   - backend\.env" -ForegroundColor Gray
Write-Host "   - frontend\.env" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Start MongoDB (in a new terminal):" -ForegroundColor Gray
Write-Host "   mongod" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Start backend (in a new terminal):" -ForegroundColor Gray
Write-Host "   cd backend ; npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Start frontend (in a new terminal):" -ForegroundColor Gray
Write-Host "   cd frontend ; npm start" -ForegroundColor Gray
Write-Host ""
Write-Host "5. Open browser: http://localhost:3000" -ForegroundColor Gray
Write-Host ""
Write-Host "Demo credentials:" -ForegroundColor Cyan
Write-Host "  Email: demo@modutrack.com" -ForegroundColor Gray
Write-Host "  Password: demo123" -ForegroundColor Gray
Write-Host ""
