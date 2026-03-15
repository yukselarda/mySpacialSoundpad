/**
 * Header - Logo, klasör seçimi, ses ekleme butonu
 */

import { useState } from 'react';
import { AudioSettings } from './AudioSettings';

export function Header({
  onAddSound,
  onAddFolder,
  folders,
  activeFolder,
  onSelectFolder,
  onRemoveFolder,
}) {
  const [showFolderInput, setShowFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const handleAddFolder = () => {
    const name = newFolderName.trim();
    if (name) {
      onAddFolder(name);
      setNewFolderName('');
      setShowFolderInput(false);
    }
  };

  return (
    <header className="flex items-center justify-between gap-4 px-4 py-3 bg-slate-800 border-b border-slate-700 shrink-0">
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-bold text-primary-400 tracking-tight">Sounpad</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => onSelectFolder(null)}
            className={`px-3 py-1 rounded-lg text-sm transition-colors ${
              !activeFolder
                ? 'bg-primary-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            Tümü
          </button>
          {folders.map((f) => (
            <button
              key={f.id}
              onClick={() => onSelectFolder(activeFolder?.id === f.id ? null : f)}
              className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                activeFolder?.id === f.id
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {f.name}
            </button>
          ))}
          {showFolderInput ? (
            <div className="flex gap-1">
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddFolder()}
                placeholder="Klasör adı"
                className="px-3 py-1 rounded-lg bg-slate-700 text-sm text-white placeholder-slate-400 focus:ring-2 focus:ring-primary-500"
                autoFocus
              />
              <button
                onClick={handleAddFolder}
                className="px-3 py-1 rounded-lg bg-primary-600 text-white text-sm hover:bg-primary-500"
              >
                Ekle
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowFolderInput(true)}
              className="px-3 py-1 rounded-lg bg-slate-700 text-slate-400 text-sm hover:bg-slate-600 hover:text-slate-200"
            >
              + Klasör
            </button>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <AudioSettings />
        <button
          onClick={onAddSound}
          className="px-4 py-2 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-500 transition-colors"
        >
          + Ses Ekle
        </button>
      </div>
    </header>
  );
}
