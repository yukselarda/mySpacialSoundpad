/**
 * Dosya yolunu Electron/Web Audio uyumlu URL'e çevirir.
 * Electron'da sounpad:// özel protokolü, aksi halde file:// kullanılır.
 */
export function pathToFileUrl(pathStr) {
  if (!pathStr || typeof pathStr !== 'string') return pathStr;
  if (pathStr.startsWith('http://') || pathStr.startsWith('https://') || pathStr.startsWith('file://') || pathStr.startsWith('sounpad://') || pathStr.startsWith('blob:')) {
    return pathStr;
  }
  // Electron: özel sounpad protokolü (yerel dosyalar için)
  if (typeof window !== 'undefined' && window.electronAPI) {
    return 'sounpad://' + encodeURIComponent(pathStr);
  }
  // Fallback: file:// (genelde web'de çalışmaz)
  const normalized = pathStr.replace(/\\/g, '/');
  const prefix = normalized.startsWith('/') ? 'file://' : 'file:///';
  return prefix + normalized;
}
