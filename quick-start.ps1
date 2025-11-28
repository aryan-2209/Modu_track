#!/usr/bin/env powershell

# ModuTrack Quick Start Script
# This script helps you get ModuTrack running with demo devices

Write-Host "╔══════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║         ModuTrack Quick Start Script             ║" -ForegroundColor Cyan
Write-Host "║     Satellite Hardware Control Dashboard        ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking for Node.js..." -ForegroundColor Yellow
if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeVersion = node --version
    Write-Host "✓ Node.js found: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "✗ Node.js not found. Please install Node.js from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Check if npm is installed
Write-Host "Checking for npm..." -ForegroundColor Yellow
if (Get-Command npm -ErrorAction SilentlyContinue) {
    $npmVersion = npm --version
    Write-Host "✓ npm found: v$npmVersion" -ForegroundColor Green
} else {
    Write-Host "✗ npm not found. Please install npm." -ForegroundColor Red
    exit 1
}

# Check if MongoDB is running
Write-Host "Checking for MongoDB..." -ForegroundColor Yellow
$mongoRunning = $false
try {
    $mongoTest = Test-NetConnection -ComputerName localhost -Port 27017 -ErrorAction SilentlyContinue
    if ($mongoTest.TcpTestSucceeded) {
        Write-Host "✓ MongoDB is running on localhost:27017" -ForegroundColor Green
        $mongoRunning = $true
    }
} catch {
    Write-Host "⚠ MongoDB doesn't appear to be running locally" -ForegroundColor Yellow
    Write-Host "  - Backend will attempt connection anyway" -ForegroundColor Gray
    Write-Host "  - To fix: Start MongoDB service or install MongoDB" -ForegroundColor Gray
}

Write-Host ""
Write-Host "Starting ModuTrack Components..." -ForegroundColor Cyan
Write-Host ""

# Install backend dependencies
Write-Host "1. Setting up Backend..." -ForegroundColor Yellow
$backendDir = Join-Path $PSScriptRoot "backend"
if (Test-Path $backendDir) {
    Set-Location $backendDir
    Write-Host "   Installing dependencies..." -ForegroundColor Gray
    npm install 2>&1 | Out-Null
    Write-Host "✓ Backend dependencies installed" -ForegroundColor Green
    
    # Start backend in background
    Write-Host "   Starting backend server..." -ForegroundColor Gray
    $backendProcess = Start-Process -FilePath "npm" -ArgumentList "start" -WindowStyle Minimized -PassThru
    Write-Host "✓ Backend server starting (PID: $($backendProcess.Id))" -ForegroundColor Green
    Write-Host "   Waiting for server to initialize..." -ForegroundColor Gray
    Start-Sleep -Seconds 3
    Write-Host "   Server should be running on http://localhost:5000" -ForegroundColor Gray
} else {
    Write-Host "✗ Backend directory not found" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Install frontend dependencies
Write-Host "2. Setting up Frontend..." -ForegroundColor Yellow
$frontendDir = Join-Path $PSScriptRoot "frontend"
if (Test-Path $frontendDir) {
    Set-Location $frontendDir
    Write-Host "   Installing dependencies (this may take a while)..." -ForegroundColor Gray
    npm install 2>&1 | Out-Null
    Write-Host "✓ Frontend dependencies installed" -ForegroundColor Green
    
    # Start frontend
    Write-Host "   Starting frontend development server..." -ForegroundColor Gray
    Write-Host "   Frontend will open in your browser automatically" -ForegroundColor Gray
    npm start
} else {
    Write-Host "✗ Frontend directory not found" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "╔══════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║         ModuTrack is Ready!                      ║" -ForegroundColor Green
Write-Host "╚══════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""
Write-Host "📱 Frontend:  http://localhost:3000" -ForegroundColor Cyan
Write-Host "🔧 Backend:   http://localhost:5000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Demo Credentials:" -ForegroundColor Yellow
Write-Host "  Email:    demo@modutrack.com" -ForegroundColor Gray
Write-Host "  Password: demo123" -ForegroundColor Gray
Write-Host ""
Write-Host "Demo Devices:" -ForegroundColor Yellow
Write-Host "  1. Modulator-01 (DVB-Modulator)" -ForegroundColor Gray
Write-Host "  2. Demodulator-01 (DVB-Demodulator)" -ForegroundColor Gray
Write-Host "  3. Radyne-Modem-01 (Radyne Modem)" -ForegroundColor Gray
Write-Host ""
Write-Host "Features:" -ForegroundColor Yellow
Write-Host "  ✓ Individual power on/off for each device" -ForegroundColor Gray
Write-Host "  ✓ Frequency adjustment (10.7 - 12.75 GHz)" -ForegroundColor Gray
Write-Host "  ✓ RF power level control (0-100%)" -ForegroundColor Gray
Write-Host "  ✓ Real-time parameter monitoring" -ForegroundColor Gray
Write-Host "  ✓ SNMP protocol integration" -ForegroundColor Gray
Write-Host ""
