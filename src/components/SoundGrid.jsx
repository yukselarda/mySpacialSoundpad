/**
 * SoundGrid - Ses kartları grid layout
 *
 * Her kart: Play, Stop, Delete, Hotkey ataması
 */

import { SoundCard } from './SoundCard';

export function SoundGrid({
  sounds,
  onPlay,
  onStop,
  onDelete,
  onUpdate,
  editingHotkey,
  onEditHotkey,
}) {
  if (!sounds.length) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-500">
        <p className="text-lg">Henüz ses yok</p>
        <p className="text-sm mt-1">Ses eklemek için &quot;+ Ses Ekle&quot; butonuna tıklayın</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {sounds.map((sound) => (
        <SoundCard
          key={sound.id}
          sound={sound}
          onPlay={() => onPlay(sound.id)}
          onStop={() => onStop(sound.id)}
          onDelete={() => onDelete(sound.id)}
          onUpdate={(updates) => onUpdate(sound.id, updates)}
          isEditingHotkey={editingHotkey === sound.id}
          onEditHotkey={() => onEditHotkey(editingHotkey === sound.id ? null : sound.id)}
        />
      ))}
    </div>
  );
}
