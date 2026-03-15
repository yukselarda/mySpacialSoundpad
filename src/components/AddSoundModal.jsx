/**
 * AddSoundModal - Ses dosyası ekleme modalı
 *
 * Electron file dialog açar, seçilen mp3/wav dosyalarını listeye ekler.
 */

export function AddSoundModal({ onClose, onAdd }) {
  const handleSelectFiles = async () => {
    if (!window.electronAPI?.openFileDialog) {
      alert('Electron ortamında çalıştırın. Tarayıcıda dosya seçimi desteklenmez.');
      return;
    }
    const paths = await window.electronAPI.openFileDialog();
    if (paths?.length) {
      onAdd(paths);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md border border-slate-700 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-100 mb-4">Ses Dosyası Ekle</h2>
        <p className="text-slate-400 text-sm mb-4">
          MP3 veya WAV dosyaları ekleyebilirsiniz. Birden fazla dosya seçebilirsiniz.
        </p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-700 text-slate-300 hover:bg-slate-600"
          >
            İptal
          </button>
          <button
            onClick={handleSelectFiles}
            className="px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-500"
          >
            Dosya Seç
          </button>
        </div>
      </div>
    </div>
  );
}
