@echo off
chcp 65001 >nul
set "INSTALLER=%~dp0Nokta-Setup.exe"
if not exist "%INSTALLER%" set "INSTALLER=%~dp0desktop\dist-release\Nokta-1.0.2-setup.exe"
if not exist "%INSTALLER%" set "INSTALLER=%~dp0desktop\dist-final\Nokta-1.0.1-win-x64.exe"
if not exist "%INSTALLER%" (
  echo فایل نصب پیدا نشد. ابتدا desktop\scripts\build-desktop.ps1 را اجرا کنید.
  pause
  exit /b 1
)
start "" "%INSTALLER%"
