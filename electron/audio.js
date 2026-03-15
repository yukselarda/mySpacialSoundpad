/**
 * Ses Çalma Modülü (Node.js / Electron)
 * 
 * Not: Electron main process'te ses çalmak için Node.js ses kütüphanesi gerekir.
 * Alternatif olarak renderer (web) Audio API kullanılabilir ve global hotkey
 * ile renderer'a mesaj gönderip orada çalınabilir.
 * 
 * Bu uygulamada ses çalma renderer'da yapılacak (web Audio API).
 * Main process sadece hotkey tetiklemesini iletir.
 * 
 * Bu dosya gelecekte native ses çalma için kullanılabilir.
 */

module.exports = {
  // Placeholder - ses renderer'da çalıyor
};
