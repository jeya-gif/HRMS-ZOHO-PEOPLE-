@echo off
title HRMS Stop
echo Stopping HRMS Node processes on ports 5000 and 5173...

for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5000" ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5173" ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1

echo Done. Close any remaining "HRMS API" or "HRMS Web" terminal windows manually.
pause
