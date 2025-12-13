@echo off
echo ========================================
echo   Demarrage du serveur Jeu de Dames
echo ========================================
echo.

cd backend-checkers

if not exist node_modules (
    echo Installation des dependances...
    call npm install
    echo.
)

echo Demarrage du serveur sur le port 3001...
echo.
node server.js
