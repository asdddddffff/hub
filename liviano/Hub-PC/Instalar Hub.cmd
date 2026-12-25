@echo off
chcp 65001 >nul
title Instalar Hub
if not exist "%~dp0archivos\instalar.ps1" (
  echo Primero descomprimi el ZIP: clic derecho, Extraer todo. Despues abri este archivo desde la carpeta nueva.
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0archivos\instalar.ps1"
echo.
pause
