@echo off
cd /d "%~dp0"
echo Menjalankan server lokal Lab Kimia di http://localhost:8767/
start "" "http://localhost:8767/"
python -m http.server 8767
pause
