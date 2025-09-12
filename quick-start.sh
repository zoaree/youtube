#!/bin/bash

# Morukatu Hızlı Başlatma Script'i
# Quick start script for Morukatu

echo "🎬 Morukatu başlatılıyor..."
echo "=========================="

# Port kontrolü
if lsof -Pi :4423 -sTCP:LISTEN -t >/dev/null ; then
    echo "⚠️  Port 4423 zaten kullanımda!"
    echo "Mevcut process'i durduruyor..."
    pm2 stop morukatu-server 2>/dev/null || true
    sleep 2
fi

# Gerekli klasörleri oluştur
mkdir -p logs

# PM2 ile başlat
echo "🚀 PM2 ile başlatılıyor..."
pm2 start ecosystem.config.js --env production

# Durum kontrolü
sleep 3
pm2 status

echo ""
echo "✅ Morukatu başlatıldı!"
echo "🌐 Erişim: http://localhost:4423"
echo "📊 İzleme: pm2 monit"
echo "📝 Loglar: pm2 logs morukatu-server"
