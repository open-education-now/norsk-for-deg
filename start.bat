@echo off
REM Vennskap - Learn together: double-click start for Windows (both courses: Norsk for Deg, Deutsch fuer Dich)
REM On the first start installs the packages, builds the app, starts the server
REM and opens the browser. Close this window to stop.
cd /d "%~dp0"
title Vennskap - Learn together

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js wurde nicht gefunden. Bitte Node.js LTS von https://nodejs.org installieren
  echo und danach diese Datei erneut doppelklicken.
  pause
  exit /b 1
)
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)"
if errorlevel 1 (
  echo Deine Node.js-Version ist zu alt. Benoetigt wird 22.13 oder neuer.
  pause
  exit /b 1
)

if not exist ".env" copy ".env.example" ".env" >nul
if not exist "node_modules" (
  echo Erster Start: Pakete werden installiert ...
  call npm.cmd install
  if errorlevel 1 goto fehler
)
echo App wird gebaut ...
call npm.cmd run build
if errorlevel 1 goto fehler

echo.
echo Vennskap startet. Der Browser oeffnet sich gleich (http://127.0.0.1:3000).
echo Dieses Fenster offen lassen, solange du lernst.
start "" /min powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 3; Start-Process 'http://127.0.0.1:3000'"
call npm.cmd start
pause
exit /b 0

:fehler
echo.
echo Es ist ein Fehler aufgetreten. Bitte die Meldungen oben kopieren und an Claude schicken.
pause
exit /b 1
