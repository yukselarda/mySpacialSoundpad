/**
 * Global Hotkey Yönetimi
 * 
 * Uygulama arka plandayken bile klavye kısayolları çalışır.
 * electron.globalShortcut veya daha güçlü alternatif için
 * uygulama içinde dinleyiciler kullanılır.
 * 
 * Not: Windows'ta global shortcut için uygulama minimize olsa bile
 * çalışması için globalShortcut kullanılacak.
 */

const { globalShortcut } = require('electron');

// Aktif hotkey map: soundId -> accelerator
const activeHotkeys = new Map();

/** Renderer'a mesaj gönderen yardımcı */
function sendToRenderer(channel, data) {
  const { BrowserWindow } = require('electron');
  const win = BrowserWindow.getAllWindows()[0];
  if (win && !win.isDestroyed() && win.webContents) {
    win.webContents.send(channel, data);
  }
}

/** Global shortcut kaydı */
function registerHotkey(soundId, accelerator) {
  if (!accelerator || !accelerator.trim()) return false;

  // Önce mevcut kaydı temizle
  unregisterHotkey(soundId);

  const normalized = normalizeAccelerator(accelerator);
  if (!normalized) return false;

  try {
    globalShortcut.register(normalized, () => {
      sendToRenderer('hotkey:pressed', soundId);
    });
    activeHotkeys.set(soundId, normalized);
    return true;
  } catch (e) {
    console.error('Hotkey kayıt hatası:', e);
    return false;
  }
}

function unregisterHotkey(soundId) {
  const acc = activeHotkeys.get(soundId);
  if (acc) {
    try {
      globalShortcut.unregister(acc);
    } catch (_) {}
    activeHotkeys.delete(soundId);
  }
}

function normalizeAccelerator(acc) {
  return acc
    .trim()
    .replace(/\s+/g, '+')
    .replace(/ctrl/gi, 'CommandOrControl')
    .replace(/control/gi, 'CommandOrControl')
    .replace(/cmd/gi, 'CommandOrControl')
    .replace(/meta/gi, 'CommandOrControl')
    .replace(/alt/gi, 'Alt')
    .replace(/shift/gi, 'Shift')
    .replace(/option/gi, 'Alt');
}

function syncHotkeys(sounds) {
  globalShortcut.unregisterAll();
  activeHotkeys.clear();

  (sounds || []).forEach((s) => {
    if (s.hotkey && s.id) {
      registerHotkey(s.id, s.hotkey);
    }
  });
}

module.exports = {
  registerHotkey,
  unregisterHotkey,
  syncHotkeys,
  setupGlobalHotkeys: () => {
    // Kurulum gerekmez - sendToRenderer direkt callback'te kullanılıyor
  },
};
