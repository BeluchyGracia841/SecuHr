@echo off
rem Double-cliquer pour demarrer SecuHR. "demarrer.cmd arret" pour tout arreter.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0demarrer.ps1" %*
if errorlevel 1 pause
