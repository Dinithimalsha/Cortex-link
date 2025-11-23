@echo off
echo ============================================
echo    Cortex-Link v2 - Starting Services
echo ============================================
echo.

REM Check if node_modules exists in root
if not exist "node_modules\" (
    echo [1/3] Installing frontend dependencies...
    call npm install
    echo.
) else (
    echo [1/3] Frontend dependencies OK
    echo.
)

REM Check if node_modules exists in server
if not exist "server\node_modules\" (
    echo [2/3] Installing backend dependencies...
    cd server
    call npm install
    cd ..
    echo.
) else (
    echo [2/3] Backend dependencies OK
    echo.
)

echo [3/3] Starting services...
echo.
echo Opening 2 terminal windows:
echo   - Terminal 1: Backend Server (port 3001)
echo   - Terminal 2: Frontend (port 5173)
echo.
echo Press Ctrl+C in any terminal to stop that service
echo.

REM Start backend server in new terminal
start "Cortex-Link Backend" cmd /k "cd /d %~dp0server && echo ========================================== && echo   CORTEX-LINK BACKEND SERVER && echo   Port: 3001 && echo ========================================== && echo. && npm run dev"

REM Wait 3 seconds for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend in new terminal
start "Cortex-Link Frontend" cmd /k "cd /d %~dp0 && echo ========================================== && echo   CORTEX-LINK FRONTEND && echo   Port: 5173 && echo ========================================== && echo. && npm run dev"

echo.
echo Services started successfully!
echo.
echo Access the application at: http://localhost:5173
echo Backend API at: http://localhost:3001
echo.
echo This window will close in 5 seconds...
timeout /t 5 >nul
