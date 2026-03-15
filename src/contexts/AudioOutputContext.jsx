/**
 * AudioOutputContext - Ses cihazları (çıkış + mikrofon)
 *
 * Çıkış: Sounpad sesini nereye göndereceği (CABLE Input)
 * Mikrofonlar: audioinput listesi (Discord'da CABLE Output seçilir)
 */

import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const AudioOutputContext = createContext(null);
const STORAGE_KEY = 'sounpad-output-device';

export function AudioOutputProvider({ children }) {
  const [outputDeviceId, setOutputDeviceId] = useState(() => {
    try {
      const v = localStorage.getItem(STORAGE_KEY) || '';
      return v === 'default' ? '' : v;
    } catch { return ''; }
  });
  const [outputDevices, setOutputDevices] = useState([]);
  const [inputDevices, setInputDevices] = useState([]);
  const audioContextRef = useRef(null);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  const loadDevices = useCallback(async (requestPermission = false) => {
    try {
      if (requestPermission && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          stream.getTracks().forEach((t) => t.stop());
        } catch (_) {}
      }
      const all = await navigator.mediaDevices.enumerateDevices();
      setOutputDevices(all.filter((d) => d.kind === 'audiooutput'));
      setInputDevices(all.filter((d) => d.kind === 'audioinput'));
      return all;
    } catch (e) {
      console.error('Ses cihazları listelenemedi:', e);
      return [];
    }
  }, []);

  const setSink = useCallback(async (deviceId) => {
    if (!deviceId || deviceId === 'default') return;
    const ctx = getAudioContext();
    if (!ctx.setSinkId) return;
    try {
      await ctx.setSinkId(deviceId);
    } catch {
      setOutputDeviceId('');
      try {
        localStorage.setItem(STORAGE_KEY, '');
      } catch (_) {}
    }
  }, [getAudioContext]);

  const selectDevice = useCallback(async (deviceId) => {
    setOutputDeviceId(deviceId || '');
    if (deviceId) await setSink(deviceId);
  }, [setSink]);

  useEffect(() => {
    loadDevices();
  }, [loadDevices]);

  useEffect(() => {
    if (!outputDeviceId || outputDeviceId === 'default') return;
    if (outputDevices.length === 0) return; // Cihaz listesi henüz yüklenmedi
    const exists = outputDevices.some((d) => d.deviceId === outputDeviceId);
    if (exists) setSink(outputDeviceId);
    else {
      setOutputDeviceId('');
      try {
        localStorage.setItem(STORAGE_KEY, '');
      } catch (_) {}
    }
  }, [outputDeviceId, outputDevices, setSink]);

  const value = {
    outputDeviceId,
    outputDevices: outputDevices,
    inputDevices: inputDevices,
    devices: outputDevices,
    selectDevice,
    loadDevices,
    getAudioContext,
  };

  return (
    <AudioOutputContext.Provider value={value}>
      {children}
    </AudioOutputContext.Provider>
  );
}

export function useAudioOutput() {
  const ctx = useContext(AudioOutputContext);
  if (!ctx) throw new Error('useAudioOutput must be used within AudioOutputProvider');
  return ctx;
}
