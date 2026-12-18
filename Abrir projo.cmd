@echo off
title projo
cd /d "%~dp0"
echo Arrancando projo... (cierra esta ventana para apagarlo)
start "" http://localhost:4317/profe.html
node servidor.js
pause
