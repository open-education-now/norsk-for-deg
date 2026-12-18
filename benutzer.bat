@echo off
title Vennskap - Benutzer verwalten
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\benutzer.ps1"
pause
