@echo off
setlocal

set "ROOT=%~dp0"

echo ============================================================
echo LMS AI AGENT DEMO - STARTING BACKEND + FRONTEND
echo ============================================================

echo [1/4] Checking frontend dependencies...
if not exist "%ROOT%frontend\node_modules" (
  echo Installing npm packages...
  start /wait "Install Frontend" cmd /c "cd /d "%ROOT%frontend" && npm install"
)

echo [2/4] Ensuring frontend environment file...
if not exist "%ROOT%frontend\.env.local" (
  copy "%ROOT%frontend\.env.local.example" "%ROOT%frontend\.env.local" >nul
)

echo [3/4] Starting backend API server...
start "Backend API" cmd /k "cd /d "%ROOT%backend" && if exist .venv\Scripts\activate.bat (call .venv\Scripts\activate.bat) && uvicorn agent:app --reload --port 8000"

echo [4/4] Starting frontend web app...
start "Frontend UI" cmd /k "cd /d "%ROOT%frontend" && npm run dev"

timeout /t 4 /nobreak >nul
start "" "http://localhost:3000"

echo Demo is running. You can close this window.
endlocal
