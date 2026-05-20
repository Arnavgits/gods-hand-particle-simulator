@echo off
set "ROOT=%~dp0"
set "URL=http://127.0.0.1:5174/"

cd /d "%ROOT%"

powershell -NoProfile -ExecutionPolicy Bypass -Command "if (-not (Get-NetTCPConnection -LocalAddress 127.0.0.1 -LocalPort 5174 -State Listen -ErrorAction SilentlyContinue)) { Start-Process -FilePath 'npm.cmd' -ArgumentList 'run','dev','--','--port','5174' -WorkingDirectory '%ROOT%' -WindowStyle Minimized }"

start "" "%URL%"
