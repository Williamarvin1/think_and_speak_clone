@echo off
REM Live Translation WebSocket Server Startup Script for Windows

echo 🚀 Starting Live Translation WebSocket Server...
echo 📁 Working directory: %CD%

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 14+ to continue.
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not installed. Please install npm to continue.
    pause
    exit /b 1
)

REM Check if package.json exists
if not exist "package.json" (
    echo ❌ package.json not found. Please run this script from the mocks directory.
    pause
    exit /b 1
)

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ Failed to install dependencies.
        pause
        exit /b 1
    )
    echo ✅ Dependencies installed successfully.
)

REM Start the server
echo 🎯 Starting WebSocket server on ws://localhost:8080/live-translation
echo 📊 Press Ctrl+C to stop the server
echo.

npm start
