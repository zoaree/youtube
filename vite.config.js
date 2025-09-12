import 'dotenv/config';
import fs from 'fs';

export default {
  build: {
    outDir: 'build',
    // sourcemap: true,
  },
  server: {
    https: process.env.SSL_CRT_FILE
      ? {
          key: fs.readFileSync(process.env.SSL_KEY_FILE),
          cert: fs.readFileSync(process.env.SSL_CRT_FILE),
        }
      : null,
    allowedHosts: true,
    proxy: {
      // API requests'leri backend'e yönlendir
      '/api': {
        target: 'http://localhost:4421',
        changeOrigin: true,
      },
      // Socket.IO bağlantısını backend'e yönlendir
      '/socket.io': {
        target: 'http://localhost:4421',
        changeOrigin: true,
        ws: true,
      },
      // Diğer backend endpoint'leri
      '/stats': 'http://localhost:4421',
      '/health': 'http://localhost:4421',
      '/createRoom': 'http://localhost:4421',
      '/searchYoutube': 'http://localhost:4421',
      '/youtubePlaylist': 'http://localhost:4421',
      '/subtitle': 'http://localhost:4421',
      '/screenshot': 'http://localhost:4421',
      '/metadata': 'http://localhost:4421',
    },
  },
};
