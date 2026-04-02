@echo off
echo ========================================
echo   Marine AI System - Full Stack Launch
echo ========================================

echo [1/3] Starting Backend (FastAPI)...
cd /d "D:\Advaya_2.0\marine-ai-system\backend-api"
start cmd /k "title Backend-API && ..\venv\Scripts\activate && uvicorn main:app --reload --host 0.0.0.0 --port 8000"

timeout /t 3 /nobreak >nul

echo [2/3] Starting Web Frontend (Vite)...
cd /d "d:\advaya_2.0_ML_models\Bgs-hackthon-frontend"
start cmd /k "title Web-Frontend && npm run dev"

timeout /t 2 /nobreak >nul

echo [3/3] Starting Mobile (Expo)...
cd /d "d:\advaya_2.0_ML_models\React_native_mobile_app\mobile"
start cmd /k "title Expo-Mobile && npx expo start"

echo.
echo ========================================
echo All 3 services launched!
echo   Backend  : http://10.148.210.197:8000
echo   Web App  : http://localhost:5173
echo   Mobile   : Scan QR in Expo terminal
echo ========================================
pause
