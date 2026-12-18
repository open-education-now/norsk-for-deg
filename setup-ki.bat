@echo off
REM Sets up a free local language model (Ollama + Gemma 3) for Vennskap (both courses).
cd /d "%~dp0"
title Vennskap - KI einrichten
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\setup-ki.ps1"
if errorlevel 1 (
  echo.
  echo Es ist ein Fehler aufgetreten. Bitte die Meldungen oben an Claude schicken.
)
echo.
pause
