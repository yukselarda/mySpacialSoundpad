/**
 * Kalıcı depolama modülü
 *
 * Ses listesi ve klasör yapısı localStorage ile kaydedilir.
 * Electron renderer'da localStorage oturumlar arası korunur.
 */

const STORAGE_KEY = 'sounpad-data';

/**
 * Veriyi kaydet
 * @param {Object} data - { sounds: [], folders: [] }
 */
export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Kayıt hatası:', e);
  }
}

const OUTPUT_DEVICE_KEY = 'sounpad-output-device';

/**
 * Veriyi yükle
 * @returns {{ sounds: [], folders: [], outputDeviceId?: string }}
 */
export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const outputDeviceId = localStorage.getItem(OUTPUT_DEVICE_KEY) || '';
    if (!raw) return { sounds: [], folders: [], outputDeviceId };
    const parsed = JSON.parse(raw);
    return {
      sounds: Array.isArray(parsed.sounds) ? parsed.sounds : [],
      folders: Array.isArray(parsed.folders) ? parsed.folders : [],
      outputDeviceId: outputDeviceId || parsed.outputDeviceId || '',
    };
  } catch {
    return { sounds: [], folders: [] };
  }
}

export function saveOutputDevice(deviceId) {
  try {
    localStorage.setItem(OUTPUT_DEVICE_KEY, deviceId || '');
  } catch (e) {
    console.error('Çıkış cihazı kaydedilemedi:', e);
  }
}
