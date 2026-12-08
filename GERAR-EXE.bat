@echo off
title Gerar instalador do Pomo-chan
cd /d "%~dp0"
call npm run build:win
if errorlevel 1 (
  echo.
  echo Algo deu errado. Copie a mensagem de erro e mande para o Claude.
  pause
  exit /b
)
echo.
echo Pronto! O instalador esta na pasta dist.
start "" "%~dp0dist"
pause
