@echo off
title Norsk - Benutzer verwalten
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\benutzer.ps1"
pause
