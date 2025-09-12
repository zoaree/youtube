# 🎬 Morukatu - Turkish Couples Movie Platform

**Rümeysa 💜 & Abdulkadir 🧡** için özel olarak tasarlanmış romantik film izleme platformu.

![Morukatu Platform](https://via.placeholder.com/800x300/6B46C1/FFFFFF?text=Morukatu+%F0%9F%8E%AC)

## ✨ Özellikler

- 💜🧡 **Özel Çift Teması**: Rümeysa (Mor) ve Abdulkadir (Turuncu) renkleri
- 🇹🇷 **Tam Türkçe**: Tüm arayüz ve mesajlar Türkçe
- 🎥 **Senkron İzleme**: Birlikte film izleme deneyimi
- 💬 **Özel Sohbet**: Renkli kullanıcı avatarları ile sohbet
- 🎭 **YouTube Entegrasyonu**: YouTube videoları izleme desteği
- 📱 **Responsive Tasarım**: Tüm cihazlarda uyumlu

## 🚀 Hızlı Kurulum

### Linux/Ubuntu/Debian

```bash
# Projeyi klonlayın
git clone <your-repo-url> morukatu
cd morukatu

# Kurulum scriptini çalıştırın
chmod +x deploy-linux.sh
./deploy-linux.sh
```

### Windows

```batch
# Projeyi indirin ve klasöre gidin
cd morukatu

# Kurulum scriptini çalıştırın
deploy-windows.bat
```

## 📋 Sistem Gereksinimleri

### Minimum Gereksinimler
- **Node.js**: 18.0+ (Önerilen: 20.x)
- **RAM**: 2GB
- **Disk**: 5GB boş alan
- **İşletim Sistemi**: Linux, Windows, macOS

### Tam Özellikler İçin
- **PostgreSQL**: 12+ (Kalıcı odalar için)
- **Redis**: 6+ (Cache ve oturum yönetimi)
- **Docker**: 20+ (VBrowser desteği için)
- **RAM**: 4GB+
- **Disk**: 10GB+ boş alan

## 🔧 Manuel Kurulum

### 1. Temel Kurulum

```bash
# Bağımlılıkları yükle
npm install

# TypeScript desteği
npm install -g tsx

# PM2 yükle
npm install -g pm2

# Projeyi build et
npm run build
```

### 2. Çevre Değişkenleri

`.env` dosyası oluşturun:

```env
NODE_ENV=production
PORT=4423
HOST=0.0.0.0

# Opsiyonel: Veritabanı
DATABASE_URL=postgresql://username:password@localhost:5432/morukatu
REDIS_URL=redis://localhost:6379

# Opsiyonel: Firebase
FIREBASE_ADMIN_SDK_CONFIG=your_firebase_config
FIREBASE_DATABASE_URL=your_firebase_url

# Opsiyonel: YouTube API
YOUTUBE_API_KEY=your_youtube_api_key
```

### 3. Uygulamayı Başlat

```bash
# PM2 ile başlat
pm2 start ecosystem.config.js --env production

# Veya doğrudan
npm start
```

## 🎮 Yönetim Komutları

### Linux
```bash
./start-morukatu.sh      # Başlat
./stop-morukatu.sh       # Durdur
./restart-morukatu.sh    # Yeniden başlat
./status-morukatu.sh     # Durum kontrolü
./backup-morukatu.sh     # Yedek al
```

### Windows
```batch
start-morukatu.bat       # Başlat
stop-morukatu.bat        # Durdur
restart-morukatu.bat     # Yeniden başlat
status-morukatu.bat      # Durum kontrolü
monitor-morukatu.bat     # İzleme
logs-morukatu.bat        # Logları görüntüle
```

### PM2 Komutları
```bash
pm2 status               # Durum kontrolü
pm2 logs morukatu-server # Logları görüntüle
pm2 monit               # Monitör
pm2 restart morukatu-server # Yeniden başlat
pm2 stop morukatu-server    # Durdur
```

## 🌐 Erişim Bilgileri

- **Yerel Erişim**: http://localhost:4423
- **Ağ Erişimi**: http://YOUR_IP:4423
- **Nginx ile**: http://YOUR_DOMAIN (Linux kurulumu sonrası)

## 🔐 Güvenlik Notları

### Firewall Ayarları

**Linux (UFW):**
```bash
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

**Windows:**
- Windows Firewall'da 4423 portunu açın
- Güvenlik yazılımlarında port iznini kontrol edin

### SSL Sertifikası (Önerilen)

Let's Encrypt ile ücretsiz SSL:
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## 🎨 Özelleştirme

### Kullanıcı Renkleri
`src/utils/index.ts` dosyasında:
```typescript
export const getColorForString = (str: string) => {
  if (str === 'Abdulkadir') return '#FF8C00'; // Turuncu
  if (str === 'Rümeysa') return '#8A2BE2';     // Mor
  // Diğer renkler...
}
```

### Tema Renkleri
`src/App.tsx` dosyasında CSS değişkenleri:
```css
:root {
  --primary-color: #6B46C1;    /* Mor */
  --secondary-color: #F97316;  /* Turuncu */
  --romantic-gradient: linear-gradient(45deg, #6B46C1, #F97316);
}
```

## 🐛 Sorun Giderme

### Yaygın Sorunlar

**Port 4423 kullanımda:**
```bash
# Linux
sudo netstat -tlnp | grep :4423
sudo kill -9 <PID>

# Windows
netstat -ano | findstr :4423
taskkill /PID <PID> /F
```

**Node.js bulunamadı:**
- Node.js 18+ sürümünü yükleyin
- PATH değişkenini kontrol edin

**PM2 bulunamadı:**
```bash
npm install -g pm2
# Veya
yarn global add pm2
```

**Build hatası:**
```bash
# Cache temizle
npm run clean
npm install
npm run build
```

### Log Dosyaları

**Linux:**
- Uygulama: `~/morukatu/logs/`
- Nginx: `/var/log/nginx/morukatu_*.log`
- Sistem: `journalctl -u morukatu-service`

**Windows:**
- Uygulama: `./logs/`
- PM2: `pm2 logs morukatu-server`

## 📦 Yedekleme

### Otomatik Yedek (Linux)
```bash
# Günlük yedek için crontab ekleyin
crontab -e
# Şu satırı ekleyin:
0 2 * * * /home/username/morukatu/backup-morukatu.sh
```

### Manuel Yedek
```bash
# Dosyalar
tar -czf morukatu_backup.tar.gz morukatu/

# Veritabanı (PostgreSQL)
pg_dump morukatu > morukatu_db.sql
```

## 🔄 Güncelleme

```bash
# Uygulamayı durdur
pm2 stop morukatu-server

# Yeni kodu çek
git pull origin main

# Bağımlılıkları güncelle
npm install

# Build et
npm run build

# Yeniden başlat
pm2 start ecosystem.config.js --env production
```

## 📞 Destek

**Sorun bildirimi için:**
1. Log dosyalarını kontrol edin
2. PM2 durumunu kontrol edin: `pm2 status`
3. Port durumunu kontrol edin: `netstat -tlnp | grep :4423`

## 🎉 Son Notlar

- 🎬 **Morukatu**: Türkiye'nin en romantik film izleme platformu
- 💜🧡 **Rümeysa & Abdulkadir** için özel tasarım
- 🚀 **4423 portu** üzerinde hizmet
- 🔒 **Güvenli ve kararlı** PM2 ile yönetim
- 🌍 **Çoklu sunucu** desteği

**İyi eğlenceler! 🍿✨**

---

*Bu platform, sevgililer için özel olarak tasarlanmış bir film izleme deneyimi sunar. Birlikte güzel anılar biriktirin! 💕*
