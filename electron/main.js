/**
 * Sounpad - Electron Ana Süreç
 * 
 * Uygulama penceresi, global hotkey ve IPC iletişimini yönetir.
 * Ses çalma arka planda bile çalışır (global hotkey).
 */

const { app, BrowserWindow, ipcMain, dialog, session } = require('electron');
const path = require('path');
const fs = require('fs');
const { setupGlobalHotkeys, syncHotkeys, registerHotkey, unregisterHotkey } = require('./hotkeys');
const { installVBCable } = require('./vbcable');

let mainWindow = null;

/** Ana pencere oluştur */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 600,
    minHeight: 400,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    show: false,
    titleBarStyle: 'default',
  });

  // Geliştirme: Vite dev server; Production: build klasörü
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/renderer/index.html'));
  }

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });
}

/** Dosya seçim dialogu */
ipcMain.handle('dialog:openFile', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'Ses Dosyaları', extensions: ['mp3', 'wav'] },
      { name: 'Tüm Dosyalar', extensions: ['*'] },
    ],
  });
  return result.canceled ? [] : result.filePaths;
});

/** Hotkey IPC - renderer ses listesini gönderir, main tüm hotkey'leri günceller */
ipcMain.handle('hotkeys:sync', (_, sounds) => {
  syncHotkeys(sounds);
});

ipcMain.handle('hotkeys:register', (_, soundId, accelerator) => {
  return registerHotkey(soundId, accelerator);
});

ipcMain.handle('hotkeys:unregister', (_, soundId) => {
  unregisterHotkey(soundId);
});

/** VB-Cable sanal mikrofon kurulumu */
ipcMain.handle('vbcable:install', async () => {
  try {
    await installVBCable();
    return { success: true };
  } catch (e) {
    console.error('VB-Cable kurulum hatası:', e);
    return { success: false, error: e.message };
  }
});

/** Windows Ses ayarlarını aç */
ipcMain.handle('shell:openSoundSettings', () => {
  if (process.platform === 'win32') {
    require('child_process').exec('start ms-settings:sound');
  }
});

/** Ses dosyasını okuyup base64 blob olarak renderer'a gönder */
ipcMain.handle('audio:getBlob', async (_, filePath) => {
  try {
    if (!fs.existsSync(filePath)) return null;
    const buffer = fs.readFileSync(filePath);
    const base64 = buffer.toString('base64');
    const ext = (filePath.split('.').pop() || '').toLowerCase();
    const mime = ext === 'wav' ? 'audio/wav' : 'audio/mpeg';
    return { base64, mime };
  } catch (e) {
    console.error('Ses dosyası okunamadı:', e);
    return null;
  }
});

/** Uygulama hazır olduğunda */
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    if (permission === 'media') callback(true);
    else callback(false);
  });
  createWindow();
  setupGlobalHotkeys();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
