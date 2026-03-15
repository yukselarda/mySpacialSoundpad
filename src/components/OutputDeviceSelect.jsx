/**
 * OutputDeviceSelect - Çıkış cihazı seçimi (sadece mikrofona gönder)
 *
 * VB-Cable yoksa uygulama içinden kurulum yapılabilir.
 */

import { useState, useEffect, useRef } from 'react';
import { useAudioOutput } from '../contexts/AudioOutputContext';
import { saveOutputDevice } from '../utils/storage';

const hasCableDevice = (devices) =>
  devices.some((d) => (d.label || '').toLowerCase().includes('cable'));

export function OutputDeviceSelect() {
  const { devices, outputDeviceId, selectDevice, loadDevices } = useAudioOutput();
  const [open, setOpen] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [installResult, setInstallResult] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    if (open) document.addEventListener('click', onOutside);
    return () => document.removeEventListener('click', onOutside);
  }, [open]);

  const handleSelect = (deviceId) => {
    selectDevice(deviceId);
    saveOutputDevice(deviceId);
    setOpen(false);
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
      if (result?.success) {
        setTimeout(() => {
          loadDevices();
        }, 1500);
      }
    } catch (e) {
      setInstallResult('error');
    } finally {
      setInstalling(false);
    }
  };

  const showInstall = !hasCableDevice(devices) && window.electronAPI?.installVBCable;
  const isWindows = navigator.platform?.toLowerCase().includes('win');

  const currentLabel = devices.find((d) => d.deviceId === outputDeviceId)?.label
    || (outputDeviceId ? 'Özel cihaz' : 'Varsayılan hoparlör');

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => { setOpen(!open); if (!open) loadDevices(); }}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-700 text-slate-300 hover:bg-slate-600 text-sm"
        title="Ses çıkışı (VB-Cable = mikrofona gönder)"
      >
        <span className="text-slate-500">🔊</span>
        <span className="max-w-[140px] truncate">{currentLabel}</span>
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 py-2 rounded-lg bg-slate-800 border border-slate-600 shadow-xl z-50 min-w-[260px]">
          <div className="px-3 py-1 text-xs text-slate-500 border-b border-slate-700 flex justify-between items-center">
            <span>Sadece bu cihaza gönder</span>
            <button
              onClick={() => loadDevices(true)}
              disabled={refreshing}
              className="text-primary-400 hover:text-primary-300 text-xs disabled:opacity-50"
            >
              {refreshing ? '...' : '🔄 Yenile'}
            </button>
          </div>
          <button
            onClick={() => handleSelect('')}
            className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-700 ${
              !outputDeviceId ? 'text-primary-400' : 'text-slate-300'
            }`}
          >
            Varsayılan hoparlör
          </button>
          {devices.map((d) => (
            <button
              key={d.deviceId}
              onClick={() => handleSelect(d.deviceId)}
              className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-700 truncate ${
                outputDeviceId === d.deviceId ? 'text-primary-400' : 'text-slate-300'
              }`}
              title={d.label || d.deviceId}
            >
              {d.label || 'Bilinmeyen cihaz'}
            </button>
          ))}
          {showInstall && isWindows && (
            <div className="border-t border-slate-700 mt-2 pt-2">
              <button
                onClick={handleInstallVBCable}
                disabled={installing}
                className="w-full px-3 py-2 text-sm bg-emerald-600/80 hover:bg-emerald-600 text-white rounded disabled:opacity-50"
              >
                {installing ? 'İndiriliyor, kuruluyor...' : '🔧 Sanal mikrofon kur (VB-Cable)'}
              </button>
              {installResult === 'success' && (
                <p className="px-3 py-2 text-xs text-emerald-400">
                  Kuruldu! Bilgisayarı yeniden başlatın, sonra &quot;Yenile&quot; tıklayıp CABLE Input seçin.
                </p>
              )}
              {installResult === 'error' && (
                <p className="px-3 py-2 text-xs text-amber-400">
                  Kurulum tamamlanamadı. Yönetici olarak çalıştırmayı deneyin.
                </p>
              )}
            </div>
          )}
          {!devices.length && !showInstall && (
            <div className="px-3 py-2 text-sm text-slate-500">
              Cihaz bulunamadı
            </div>
          )}
        </div>
      )}
    </div>
  );
}
