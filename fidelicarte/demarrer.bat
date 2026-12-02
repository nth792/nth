@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js n est pas installe. Va sur https://nodejs.org, installe la version LTS, puis relance ce fichier.
  pause
  exit /b 1
)
start "" http://localhost:3000
node server.js
pause
