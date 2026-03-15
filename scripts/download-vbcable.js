#!/usr/bin/env node
/**
 * VB-Cable zip'ini indirip resources/vbcable/ içine kaydeder.
 * Terminalde çalıştır: npm run prepare:vbcable
 * (console.log çıktıları terminalde görünür, uygulama DevTools'ta değil)
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const URL = 'https://download.vb-audio.com/Download_CABLE/VBCABLE_Driver_Pack45.zip';
const DEST = path.join(__dirname, '..', 'resources', 'vbcable', 'VBCABLE_Driver_Pack45.zip');

function download(url, dest, redirectCount = 0) {
  if (redirectCount > 5) {
    console.error('Çok fazla yönlendirme');
    process.exit(1);
  }

  const protocol = url.startsWith('https') ? https : http;
  const file = fs.createWriteStream(dest);

  console.log('İndiriliyor:', url);

  const req = protocol.get(url, (res) => {
    if (res.statusCode === 301 || res.statusCode === 302) {
      file.close();
      fs.unlink(dest, () => {});
      const location = res.headers.location;
      if (!location) {
        console.error('Yönlendirme URL\'i yok');
        process.exit(1);
      }
      const nextUrl = location.startsWith('http') ? location : new URL(location, url).href;
      download(nextUrl, dest, redirectCount + 1);
      return;
    }
    if (res.statusCode !== 200) {
      file.close();
      fs.unlink(dest, () => {});
      console.error('Hata:', res.statusCode, res.statusMessage);
      process.exit(1);
    }
    res.pipe(file);
    file.on('finish', () => {
      file.close();
      console.log('İndirildi:', DEST);
    });
  });

  req.on('error', (err) => {
    file.close();
    fs.unlink(dest, () => {});
    console.error('İndirme hatası:', err.message);
    process.exit(1);
  });
}

const dir = path.dirname(DEST);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

console.log('VB-Cable indiriliyor...');
download(URL, DEST);
