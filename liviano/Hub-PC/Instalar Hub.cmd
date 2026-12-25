@echo off
chcp 65001 >nul
title Instalar Hub
if not exist "%~dp0archivos\instalar.ps1" (
  echo Primero descomprimi el ZIP: clic derecho, Extraer todo. Despues abri este archivo desde la carpeta nueva.
  echo First extract the ZIP: right click, Extract All. Then open this file from the new folder.
  echo Primeiro extraia o ZIP: clique direito, Extrair tudo. Depois abra este arquivo na pasta nova.
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0archivos\instalar.ps1"
echo.
pause
