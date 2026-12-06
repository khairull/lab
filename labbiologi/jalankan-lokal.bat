@echo off
cd /d "%~dp0"
echo Menjalankan server lokal Lab Biologi di http://localhost:8765/
start "" "http://localhost:8765/"
python -m http.server 8765
pause
