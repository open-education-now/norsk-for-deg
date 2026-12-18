@echo off
REM Share Vennskap in your own Wi-Fi/hotspot with other devices (or stop sharing).
REM Needs administrator rights for the Windows Firewall - Windows asks once.
cd /d "%~dp0"
title Vennskap - Netzwerk-Freigabe
net session >nul 2>&1
if errorlevel 1 (
  echo Administratorrechte werden angefordert ...
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\netzwerk.ps1"
if errorlevel 1 (
  echo.
  echo Es ist ein Fehler aufgetreten. Bitte die Meldungen oben an Claude schicken.
)
echo.
pause
