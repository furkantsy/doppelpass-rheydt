@echo off
cd /d "%~dp0"
set "HOST=0.0.0.0"
echo Lokales WLAN. Auf dem Handy die IPv4-Adresse dieses PCs mit Port 8080 aufrufen.
ipconfig | findstr /i "IPv4"
node server.mjs
pause
