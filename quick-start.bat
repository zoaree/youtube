@echo off
title Morukatu - Quick Start
color 0B

echo.
echo 🎬 Morukatu başlatılıyor...
echo ==========================

REM Logs klasörünü oluştur
if not exist "logs" mkdir logs

REM Port kontrolü ve temizlik
echo 🔍 Port 4423 kontrol ediliyor...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :4423') do (
    echo ⚠️  Port 4423 kullanımda, process durduruluyor...
    taskkill /PID %%a /F >nul 2>&1
)

REM PM2 ile başlat
echo 🚀 PM2 ile başlatılıyor...
pm2 start ecosystem.config.js --env production

REM Durum kontrolü
timeout /t 3 >nul
pm2 status

echo.
echo ✅ Morukatu başlatıldı!
echo 🌐 Erişim: http://localhost:4423
echo 📊 İzleme: pm2 monit  
echo 📝 Loglar: pm2 logs morukatu-server
echo.

REM Tarayıcıda aç
echo Tarayıcıda açılıyor...
timeout /t 2 >nul
start http://localhost:4423

pause
