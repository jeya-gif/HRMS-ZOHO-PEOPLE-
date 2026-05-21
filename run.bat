@echo off
setlocal EnableExtensions
title HRMS Launcher
cd /d "%~dp0"

echo ============================================
echo   HRMS - Human Resource Management System
echo ============================================
echo   Database : HRMS_DB on MIRAL\SQLEXPRESS
echo   API      : http://localhost:5000/api
echo   Web App  : http://localhost:5173
echo ============================================
echo.

:: --- Check Node.js ---
where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js is not installed. Install from https://nodejs.org
  pause
  exit /b 1
)

:: --- Start SQL Server Express service (if stopped) ---
echo [1/5] Ensuring SQL Server Express is running...
sc query MSSQL$SQLEXPRESS >nul 2>&1
if %errorlevel%==0 (
  sc query MSSQL$SQLEXPRESS | find "RUNNING" >nul
  if errorlevel 1 (
    echo       Starting service MSSQL$SQLEXPRESS...
    net start MSSQL$SQLEXPRESS >nul 2>&1
    if errorlevel 1 (
      echo       [WARN] Could not start SQL service. Start it manually in services.msc
    ) else (
      echo       SQL Server Express started.
    )
  ) else (
    echo       SQL Server Express is already running.
  )
) else (
  echo       [INFO] MSSQL$SQLEXPRESS service not found - using your existing SQL instance.
)
:: SQL Browser optional (ODBC uses named pipes without it)
sc query SQLBrowser >nul 2>&1
if %errorlevel%==0 (
  sc query SQLBrowser | find "RUNNING" >nul
  if errorlevel 1 (
    echo       [INFO] SQL Browser stopped - OK, ODBC connection does not require it.
  )
)

:: --- Install dependencies if needed ---
echo.
echo [2/5] Checking npm dependencies...
if not exist "hrms-api\node_modules\" (
  echo       Installing backend packages...
  pushd hrms-api
  call npm install
  if errorlevel 1 goto :fail
  popd
)
if not exist "hrms-web\node_modules\" (
  echo       Installing frontend packages...
  pushd hrms-web
  call npm install
  if errorlevel 1 goto :fail
  popd
)
echo       Dependencies OK.

:: --- Test database connection ---
echo.
echo [3/5] Testing database connection (HRMS_DB)...
pushd hrms-api
call npm run test:db
if errorlevel 1 (
  popd
  echo.
  echo [ERROR] Database connection failed.
  echo Edit hrms-api\.env and set your server/auth, then run again.
  echo   DB_SERVER=MIRAL\SQLEXPRESS
  echo   DB_NAME=HRMS_DB
  echo   DB_USE_WINDOWS_AUTH=true
  echo.
  echo   Or SQL login: DB_USE_WINDOWS_AUTH=false, DB_USER=sa, DB_PASSWORD=...
  pause
  exit /b 1
)
popd

:: --- Seed admin user if missing ---
echo.
echo [4/5] Ensuring admin user exists...
pushd hrms-api
call npm run seed 2>nul
call npm run fix-admin 2>nul
call npm run repair-orphans 2>nul
call npm run seed:demo 2>nul
popd

:: --- Start Backend API ---
echo.
echo [5/5] Starting Backend API and Frontend...
start "HRMS API" cmd /k "cd /d "%~dp0hrms-api" && echo HRMS Backend API && npm run dev"

timeout /t 4 /nobreak >nul

:: --- Start Frontend ---
start "HRMS Web" cmd /k "cd /d "%~dp0hrms-web" && echo HRMS Frontend && npm run dev"

timeout /t 5 /nobreak >nul

:: --- Open browser ---
start "" "http://localhost:5173"

echo.
echo ============================================
echo   HRMS is starting!
echo   - API window  : HRMS API  (port 5000)
echo   - Web window  : HRMS Web  (port 5173)
echo   - Login       : admin@hrms.com / Admin@123
echo.
echo   Close the API and Web terminal windows to stop.
echo ============================================
pause
exit /b 0

:fail
echo [ERROR] Setup failed.
pause
exit /b 1
