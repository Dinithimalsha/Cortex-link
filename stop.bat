@echo off
echo ============================================
echo    Cortex-Link v2 - Stopping Services
echo ============================================
echo.

echo Killing Node.js processes...
taskkill /F /IM node.exe >nul 2>&1

if %errorlevel% equ 0 (
    echo All services stopped successfully!
) else (
    echo No services were running
)

echo.
echo This window will close in 3 seconds...
timeout /t 3 >nul
