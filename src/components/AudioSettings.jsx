/**
 * AudioSettings - Çıkış ve mikrofon için ayrı alanlar
 *
 * Bölüm 1: Sounpad çıkışı (CABLE Input seç)
 * Bölüm 2: Mikrofonlar (Discord'da CABLE Output kullan)
 */

import { useState, useEffect, useRef } from 'react';
import { useAudioOutput } from '../contexts/AudioOutputContext';
import { saveOutputDevice } from '../utils/storage';

const hasCableOutput = (devices) =>
  devices.some((d) => (d.label || '').toLowerCase().includes('cable'));
const hasCableInput = (devices) =>
  devices.some((d) => (d.label || '').toLowerCase().includes('cable'));

export function AudioSettings() {
  const {
    outputDeviceId,
    outputDevices,
    inputDevices,
    selectDevice,
    loadDevices,
  } = useAudioOutput();

  const [open, setOpen] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [installResult, setInstallResult] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    if (open) {
      loadDevices(true);
      document.addEventListener('click', onOutside);
    }
    return () => document.removeEventListener('click', onOutside);
  }, [open, loadDevices]);

  const handleSelectOutput = (deviceId) => {
    selectDevice(deviceId);
    saveOutputDevice(deviceId);
    setInstallResult(null);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadDevices(true);
    } finally {
      setRefreshing(false);
    }
  };

  const handleInstallVBCable = async () => {
    if (!window.electronAPI?.installVBCable) return;
    setInstalling(true);
    setInstallResult(null);
    try {
      const result = await window.electronAPI.installVBCable();
      setInstallResult(result?.success ? 'success' : 'error');
      if (result?.success) setTimeout(() => loadDevices(true), 2000);
    } catch {
      setInstallResult('error');
    } finally {
      setInstalling(false);
    }
  };

  const showInstall = !hasCableInput(outputDevices) && !hasCableOutput(inputDevices);
  const isWindows = navigator.platform?.toLowerCase().includes('win');
  const currentLabel =
    outputDevices.find((d) => d.deviceId === outputDeviceId)?.label ||
    (outputDeviceId ? 'Özel cihaz' : 'Varsayılan hoparlör');

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-700 text-slate-300 hover:bg-slate-600 text-sm"
        title="Ses ayarları"
      >
        <span className="text-slate-500">🔊</span>
        <span className="max-w-[140px] truncate">{currentLabel}</span>
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-1 py-3 rounded-xl bg-slate-800 border border-slate-600 shadow-xl z-50 w-80 max-h-[70vh] overflow-y-auto">
          <div className="px-3 pb-2 flex justify-between items-center border-b border-slate-700">
            <span className="text-sm font-medium text-slate-200">Ses Ayarları</span>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="text-xs text-primary-400 hover:text-primary-300 disabled:opacity-50"
            >
              {refreshing ? '...' : '🔄 Yenile'}
            </button>
          </div>

          {/* Çıkış cihazları */}
          <div className="px-3 pt-3">
            <div className="text-xs text-slate-500 mb-2">Sounpad çıkışı (buraya ses gider)</div>
            <div className="space-y-0.5">
              <button
                onClick={() => handleSelectOutput('')}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                  !outputDeviceId ? 'bg-primary-600/30 text-primary-300' : 'hover:bg-slate-700 text-slate-300'
                }`}
              >
                Varsayılan hoparlör
              </button>
              {outputDevices.map((d) => (
                <button
                  key={d.deviceId}
                  onClick={() => handleSelectOutput(d.deviceId)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm truncate ${
                    outputDeviceId === d.deviceId
                      ? 'bg-primary-600/30 text-primary-300'
                      : 'hover:bg-slate-700 text-slate-300'
                  }`}
                  title={d.label || d.deviceId}
                >
                  {d.label || 'Çıkış cihazı'}
                </button>
              ))}
            </div>
          </div>

          {/* Mikrofonlar - ayrı alan */}
          <div className="px-3 pt-4 mt-2 border-t border-slate-700">
            <div className="text-xs text-slate-500 mb-2">
              Mikrofonlar (Discord/OBS&apos;de bunu seçin)
            </div>
            <div className="space-y-0.5">
              {inputDevices.length === 0 ? (
                <div className="px-3 py-2 text-sm text-slate-500">
                  Mikrofon bulunamadı. &quot;Yenile&quot; deneyin.
                </div>
              ) : (
                inputDevices.map((d) => (
                  <div
                    key={d.deviceId}
                    className="px-3 py-2 rounded-lg text-sm text-slate-400 bg-slate-700/50"
                    title={d.label || d.deviceId}
                  >
                    {(d.label || 'Mikrofon').toLowerCase().includes('cable') && (
                      <span className="text-emerald-400 mr-1">●</span>
                    )}
                    {d.label || 'Mikrofon'}
                  </div>
                ))
              )}
            </div>
            <p className="text-xs text-slate-500 mt-2 px-1">
              CABLE Output = sanal mikrofon. Sounpad çıkışı CABLE Input ise Discord buradan ses alır.
            </p>
            {!hasCableOutput(inputDevices) && isWindows && (
              <div className="mt-2 space-y-1">
                <p className="text-xs text-amber-400">
                  CABLE görünmüyorsa sürücü yüklenmemiş olabilir.
                </p>
                <button
                  onClick={() => window.electronAPI?.openSoundSettings?.()}
                  className="text-xs text-primary-400 hover:text-primary-300 underline"
                >
                  Windows Ses ayarlarını aç →
                </button>
              </div>
            )}
          </div>

          {/* VB-Cable kur */}
          {showInstall && isWindows && (
            <div className="px-3 pt-3 mt-2 border-t border-slate-700">
              <button
                onClick={handleInstallVBCable}
                disabled={installing}
                className="w-full px-3 py-2 rounded-lg bg-emerald-600/80 hover:bg-emerald-600 text-white text-sm disabled:opacity-50"
              >
                {installing ? 'İndiriliyor, kuruluyor...' : '🔧 VB-Cable kur / yeniden kur'}
              </button>
              {installResult === 'success' && (
                <p className="mt-2 text-xs text-emerald-400">
                  Kuruldu! Bilgisayarı yeniden başlatın, sonra Yenile tıklayın.
                </p>
              )}
              {installResult === 'error' && (
                <p className="mt-2 text-xs text-amber-400">Kurulum başarısız. Yönetici olarak deneyin.</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
