@echo off
echo ========================================
echo   YouConect - Demarrage du Backend
echo ========================================
echo.

cd backend

echo [1/2] Verification de Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERREUR: Node.js n'est pas installe!
    echo Telechargez-le sur: https://nodejs.org/
    pause
    exit /b 1
)
echo    ✓ Node.js detecte

echo.
echo [2/2] Demarrage du serveur backend...
echo.
echo ----------------------------------------
echo Backend API : http://localhost:5000
echo ----------------------------------------
echo.
echo Appuyez sur Ctrl+C pour arreter
echo.

npm run dev
