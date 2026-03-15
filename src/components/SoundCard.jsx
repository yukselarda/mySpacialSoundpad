/**
 * SoundCard - Tek bir ses kartı
 *
 * Play, Stop, Delete butonları + Hotkey atama
 * Web Audio API ile seçilen çıkış cihazına (örn. VB-Cable) yönlendirir
 */

import { useRef, useEffect, useState, useCallback } from 'react';
import { useAudioOutput } from '../contexts/AudioOutputContext';

export function SoundCard({
  sound,
  onPlay,
  onStop,
  onDelete,
  onUpdate,
  isEditingHotkey,
  onEditHotkey,
}) {
  const audioRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const blobUrlRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const { getAudioContext, outputDeviceId } = useAudioOutput();

  /** Blob URL oluştur - main process'ten base64 alır */
  const getPlayableUrl = useCallback(async () => {
    if (window.electronAPI?.getAudioBlob) {
      const result = await window.electronAPI.getAudioBlob(sound.path);
      if (result?.base64 && result?.mime) {
        const binary = atob(result.base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        const blob = new Blob([bytes], { type: result.mime });
        if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = URL.createObjectURL(blob);
        return blobUrlRef.current;
      }
    }
    return null;
  }, [sound.path]);

  const handlePlay = useCallback(async () => {
    try {
      const url = await getPlayableUrl();
      if (!url) {
        console.error('Ses URL\'i alınamadı - Electron\'da mı çalışıyorsunuz?');
        return;
      }
      const ctx = getAudioContext();
      if (outputDeviceId && ctx.setSinkId) {
        try {
          await ctx.setSinkId(outputDeviceId);
        } catch (_) {
          // Cihaz yoksa varsayılan devam eder
        }
      }
      if (!audioRef.current) {
        const audio = new Audio(url);
        audioRef.current = audio;
        const source = ctx.createMediaElementSource(audio);
        source.connect(ctx.destination);
        sourceNodeRef.current = source;
        audio.onended = () => setIsPlaying(false);
        audio.onplay = () => setIsPlaying(true);
        audio.onpause = () => setIsPlaying(false);
        await audio.play();
      } else {
        audioRef.current.src = url;
        audioRef.current.currentTime = 0;
        await audioRef.current.play();
      }
    } catch (e) {
      console.error('Ses çalınamadı:', e);
    }
  }, [getPlayableUrl, getAudioContext, outputDeviceId]);

  const handleStop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
  }, []);

  /** Sounpad:play event - bu ses çalınacak */
  useEffect(() => {
    const handler = (e) => {
      if (e.detail?.soundId === sound.id) handlePlay();
    };
    window.addEventListener('sounpad:play', handler);
    return () => window.removeEventListener('sounpad:play', handler);
  }, [sound.id, handlePlay]);

  /** Sounpad:stop event */
  useEffect(() => {
    const handler = (e) => {
      if (e.detail?.soundId === sound.id) handleStop();
    };
    window.addEventListener('sounpad:stop', handler);
    return () => window.removeEventListener('sounpad:stop', handler);
  }, [sound.id, handleStop]);

  const handleHotkeyCapture = (e) => {
    e.preventDefault();
    const parts = [];
    if (e.ctrlKey || e.metaKey) parts.push('Ctrl');
    if (e.altKey) parts.push('Alt');
    if (e.shiftKey) parts.push('Shift');
    if (e.key && !['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) {
      parts.push(e.key.toUpperCase());
    }
    if (parts.length) {
      onUpdate({ hotkey: parts.join('+') });
      onEditHotkey();
    }
  };

  return (
    <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 hover:border-slate-600 transition-colors flex flex-col gap-3">
      <div className="font-medium text-slate-100 truncate" title={sound.name}>
        {sound.name}
      </div>
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={onPlay}
          className="flex-1 min-w-[60px] px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium"
        >
          ▶ Play
        </button>
        <button
          onClick={handleStop}
          className="flex-1 min-w-[60px] px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium"
        >
          ■ Stop
        </button>
        <button
          onClick={onDelete}
          className="px-3 py-2 rounded-lg bg-red-600/80 hover:bg-red-600 text-white text-sm"
          title="Sil"
        >
          🗑
        </button>
      </div>
      <div className="text-xs text-slate-500">
        {isEditingHotkey ? (
          <input
            type="text"
            className="w-full px-2 py-1 rounded bg-slate-700 text-slate-200"
            placeholder="Kısayol tuşlarına basın..."
            onKeyDown={handleHotkeyCapture}
            autoFocus
          />
        ) : (
          <button
            onClick={onEditHotkey}
            className="w-full text-left px-2 py-1 rounded hover:bg-slate-700/50 transition-colors"
          >
            {sound.hotkey ? `⌨ ${sound.hotkey}` : '⌨ Kısayol ata'}
          </button>
        )}
      </div>
    </div>
  );
}
