/**
 * Preload Script - Renderer ile Main arasında güvenli köprü
 * 
 * contextBridge ile sadece gerekli API'ler renderer'a expose edilir.
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  /** Dosya seçim dialogunu açar, seçilen dosya yollarını döner */
  openFileDialog: () => ipcRenderer.invoke('dialog:openFile'),
  /** VB-Cable sanal mikrofon kurar */
  installVBCable: () => ipcRenderer.invoke('vbcable:install'),
  /** Windows Ses ayarlarını aç */
  openSoundSettings: () => ipcRenderer.invoke('shell:openSoundSettings'),
  /** Ses dosyasını base64 blob olarak al */
  getAudioBlob: (filePath) => ipcRenderer.invoke('audio:getBlob', filePath),
  /** Hotkey dinleyicisi - main process'ten tetiklenir. Cleanup fonksiyonu döner. */
  onHotkeyPressed: (callback) => {
    const handler = (_, soundId) => callback(soundId);
    ipcRenderer.on('hotkey:pressed', handler);
    return () => ipcRenderer.removeListener('hotkey:pressed', handler);
  },
  /** Hotkey senkronizasyonu - tüm seslerin hotkey'lerini main process'e gönder */
  syncHotkeys: (sounds) => ipcRenderer.invoke('hotkeys:sync', sounds),
  registerHotkey: (soundId, accelerator) => ipcRenderer.invoke('hotkeys:register', soundId, accelerator),
  unregisterHotkey: (soundId) => ipcRenderer.invoke('hotkeys:unregister', soundId),
});
