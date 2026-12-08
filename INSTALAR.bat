@echo off
title Instalar Pomo-chan
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo O Node.js nao esta instalado. Baixe a versao LTS em https://nodejs.org e rode este arquivo de novo.
  pause
  exit /b
)
echo Instalando as bibliotecas do app (precisa de internet)...
call npm install react react-dom @electron-toolkit/utils pdfjs-dist @fontsource-variable/inter @fontsource-variable/outfit
if errorlevel 1 goto erro
echo.
echo Instalando as ferramentas (Electron, Vite, electron-builder)...
call npm install -D electron electron-vite electron-builder vite @vitejs/plugin-react
if errorlevel 1 goto erro
echo.
echo Pronto! Agora de dois cliques em INICIAR.bat para abrir o app.
pause
exit /b
:erro
echo.
echo Algo deu errado. Copie a mensagem de erro que aparece acima e mande para o Claude.
pause
