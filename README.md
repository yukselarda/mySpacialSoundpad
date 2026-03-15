# Sounpad

Masaüstü Soundpad uygulaması — ses klipleri, global hotkey ve klasör yönetimi.

## Teknolojiler

- **Electron** — masaüstü uygulama
- **React** — frontend
- **Vite** — derleme ve geliştirme sunucusu
- **TailwindCSS** — UI stilleri
- **Node.js** — backend (Electron main process)

## Özellikler

1. MP3 ve WAV ses dosyaları ekleme
2. Sesleri grid layout (soundboard) ile görüntüleme
3. Her ses için: Play, Stop, Delete butonları
4. Her sese global hotkey (klavye kısayolu) atama
5. Arka planda bile hotkey ile ses çalma
6. Aynı anda birden fazla ses çalma
7. Klasörler ile sesleri gruplama (soundboard)
8. localStorage ile oturumlar arası veri kaydetme

## Kurulum

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme modunda çalıştır
npm run dev

# Sadece Vite dev server (tarayıcıda test)
npm run dev:vite

# Production build
npm run build

# Production build sonrası Electron'u çalıştır
npm run electron:dev
```

## Çalıştırma

### Geliştirme

```bash
npm run dev
```

Bu komut hem Vite dev server'ı hem de Electron penceresini başlatır. Kod değişikliklerinde uygulama otomatik yenilenir.

### Production

```bash
npm run build
npm run electron:dev
```

## Proje Yapısı

```
sounpad/
├── electron/
│   ├── main.js      # Electron ana süreç (pencere, IPC, dialog)
│   ├── preload.js   # Renderer–main güvenli köprü
│   ├── hotkeys.js   # Global hotkey yönetimi
│   └── audio.js     # (Opsiyonel) Native ses modülü
├── src/
│   ├── components/
│   │   ├── Header.jsx       # Logo, klasör seçimi, ses ekleme
│   │   ├── SoundGrid.jsx    # Ses kartları grid
│   │   ├── SoundCard.jsx    # Tek ses kartı (Play/Stop/Delete/Hotkey)
│   │   └── AddSoundModal.jsx
│   ├── utils/
│   │   ├── storage.js       # localStorage kayıt
│   │   └── fileUrl.js       # Dosya yol → URL dönüşümü
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
├── vite.config.js
├── tailwind.config.js
└── index.html
```

## Sadece Mikrofona Gönderme

Sounpad seslerini Discord, OBS, Zoom vb. uygulamalarda mikrofon gibi kullanmak için:

1. Header'daki **🔊** butonuna tıkla
2. **"🔧 Sanal mikrofon kur (VB-Cable)"** ile uygulama içinden VB-Cable kur
3. Uygulamayı yeniden başlat, sonra **CABLE Input** seç
4. Discord/OBS'de mikrofon olarak **CABLE Output** seç

Steam/paket dağıtımında VB-Cable zip pakete dahil edilir; kullanıcı ek kurulum yapmadan kullanır.

**Build (Steam/paket için):** `npm run electron:build` önce `prepare:vbcable` çalıştırıp zip indirir, pakete ekler.

## Hotkey Formatı

- Örnek: `Ctrl+Shift+A`, `Alt+1`
- Kısayol atamak için kart üzerindeki "Kısayol ata" alanına tıklayıp tuşlara basın.
- Global hotkey uygulama minimize olsa bile çalışır.

## Lisans

MIT
