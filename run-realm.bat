@echo off
echo ===================================================
echo        STARTING REALM (WEB + API + TUNNEL)
echo ===================================================
echo.
echo Web Application (Local):      http://localhost:3000
echo Backend API (Local):          http://localhost:8000
echo Public URL (Tunnel):          https://app.thebetatesters.xyz
echo.
echo Press Ctrl+C in this window to stop all services.
echo.
cd realm
npm run dev:all
