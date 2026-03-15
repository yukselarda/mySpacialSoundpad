/**
 * Sounpad - Ana Uygulama Bileşeni
 *
 * Ses listesi, klasör yapısı, hotkey yönetimi ve persistance burada yönetilir.
 */

import { useState, useEffect, useCallback } from 'react';
import { loadData, saveData } from './utils/storage';
import { AudioOutputProvider } from './contexts/AudioOutputContext';
import { Header } from './components/Header';
import { SoundGrid } from './components/SoundGrid';
import { AddSoundModal } from './components/AddSoundModal';

/** Benzersiz ID üret */
function generateId() {
  return `snd_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [sounds, setSounds] = useState([]);
  const [folders, setFolders] = useState([]);
  const [activeFolder, setActiveFolder] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingHotkey, setEditingHotkey] = useState(null);

  /** Başlangıçta veriyi yükle */
  useEffect(() => {
    const data = loadData();
    setSounds(data.sounds || []);
    setFolders(data.folders || []);
  }, []);

  /** Veri değişince kaydet */
  useEffect(() => {
    saveData({ sounds, folders });
  }, [sounds, folders]);

  /** Hotkey senkronizasyonu - ses listesi değişince main process'e gönder */
  useEffect(() => {
    if (window.electronAPI?.syncHotkeys) {
      window.electronAPI.syncHotkeys(sounds);
    }
  }, [sounds]);

  /** Global hotkey tetiklenince ilgili sesi çal */
  useEffect(() => {
    if (!window.electronAPI?.onHotkeyPressed) return;
    const handler = (soundId) => {
      const s = sounds.find((x) => x.id === soundId);
      if (s) {
        const event = new CustomEvent('sounpad:play', { detail: { soundId } });
        window.dispatchEvent(event);
      }
    };
    const remove = window.electronAPI.onHotkeyPressed(handler);
    return () => remove?.();
  }, [sounds]);

  const addSounds = useCallback((filePaths) => {
    const folderId = activeFolder?.id || null;
    const newSounds = filePaths.map((path) => {
      const name = path.split(/[/\\]/).pop().replace(/\.[^.]+$/, '');
      return {
        id: generateId(),
        name,
        path,
        hotkey: '',
        folderId,
        addedAt: Date.now(),
      };
    });
    setSounds((prev) => [...prev, ...newSounds]);
  }, [activeFolder]);

  const removeSound = useCallback((id) => {
    setSounds((prev) => prev.filter((s) => s.id !== id));
    if (window.electronAPI?.unregisterHotkey) {
      window.electronAPI.unregisterHotkey(id);
    }
  }, []);

  const updateSound = useCallback((id, updates) => {
    setSounds((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  }, []);

  const addFolder = useCallback((name) => {
    const id = `folder_${Date.now()}`;
    setFolders((prev) => [...prev, { id, name }]);
  }, []);

  const removeFolder = useCallback((id) => {
    setFolders((prev) => prev.filter((f) => f.id !== id));
    setSounds((prev) => prev.map((s) => (s.folderId === id ? { ...s, folderId: null } : s)));
    if (activeFolder?.id === id) setActiveFolder(null);
  }, [activeFolder]);

  const filteredSounds = activeFolder
    ? sounds.filter((s) => s.folderId === activeFolder.id)
    : sounds;

  return (
    <AudioOutputProvider>
      <div className="flex flex-col h-screen bg-slate-900">
        <Header
        onAddSound={() => setShowAddModal(true)}
        onAddFolder={addFolder}
        folders={folders}
        activeFolder={activeFolder}
        onSelectFolder={setActiveFolder}
        onRemoveFolder={removeFolder}
      />
      <main className="flex-1 overflow-auto p-4">
        <SoundGrid
          sounds={filteredSounds}
          onPlay={(id) => {
            const event = new CustomEvent('sounpad:play', { detail: { soundId: id } });
            window.dispatchEvent(event);
          }}
          onStop={(id) => {
            const event = new CustomEvent('sounpad:stop', { detail: { soundId: id } });
            window.dispatchEvent(event);
          }}
          onDelete={removeSound}
          onUpdate={updateSound}
          editingHotkey={editingHotkey}
          onEditHotkey={setEditingHotkey}
        />
      </main>
      {showAddModal && (
        <AddSoundModal
          onClose={() => setShowAddModal(false)}
          onAdd={addSounds}
        />
      )}
      </div>
    </AudioOutputProvider>
  );
}
