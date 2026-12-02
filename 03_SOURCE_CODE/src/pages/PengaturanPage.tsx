import React, { useState } from 'react';
import { Save, RotateCcw, Info, Settings as SettingsIcon, Download } from 'lucide-react';
import { useSimStore, DEFAULT_DAILY_CONFIGS } from '../store/simStore';
import toast from 'react-hot-toast';

export default function PengaturanPage() {
  const { settings, updateSettings, dailyConfigs, setDailyConfig, regions, resetToDefaults, history } = useSimStore();
  const [localSettings, setLocalSettings] = useState({ ...settings });
  const [localConfigs, setLocalConfigs] = useState(dailyConfigs.map((c) => ({ ...c })));

  function handleSave() {
    updateSettings(localSettings);
    localConfigs.forEach((c) => setDailyConfig(c));
    toast.success('Pengaturan berhasil disimpan.');
  }

  function handleReset() {
    resetToDefaults();
    setLocalSettings({ ...useSimStore.getState().settings });
    setLocalConfigs(DEFAULT_DAILY_CONFIGS.map((c) => ({ ...c })));
    toast('Semua data direset ke default paper.', { icon: '↺' });
  }

  function exportCSV() {
    if (history.length === 0) {
      toast.error('Tidak ada data untuk diekspor.');
      return;
    }
    const rows = [
      ['Hari', 'Wilayah', 'Kebutuhan Dasar', 'Tunggakan Sebelum', 'Total Kebutuhan', 'Blok Terpilih', 'Tersalurkan', 'Tunggakan Baru', 'Status'],
    ];
    history.forEach((h) => {
      h.regionResults.forEach((r) => {
        const usedBlocks = Array.from(
          new Set(
            h.turns
              .filter((t) => t.regionId === r.regionId && t.selectedBlock)
              .map((t) => t.selectedBlock!.toUpperCase())
          )
        );
        rows.push([
          String(h.day),
          r.regionName,
          String(r.needBase),
          String(r.backlogBefore),
          String(r.totalNeed),
          usedBlocks.length > 0 ? usedBlocks.join('+') : '–',
          String(r.distributed),
          String(r.backlogAfter),
          r.status === 'berhasil' ? 'Berhasil' : r.status === 'parsial' ? 'Parsial' : 'Tidak Terpenuhi',
        ]);
      });
    });
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pdam-simulation-results.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Data berhasil diekspor ke CSV.');
  }

  function getConfigForDay(day: number) {
    return localConfigs.find((c) => c.day === day);
  }

  function updateConfigSupply(day: number, supply: number) {
    setLocalConfigs((prev) =>
      prev.map((c) => (c.day === day ? { ...c, additionalSupply: supply } : c))
    );
  }

  function updateConfigNeed(day: number, regionId: string, need: number) {
    setLocalConfigs((prev) =>
      prev.map((c) => {
        if (c.day !== day) return c;
        const exists = c.regionNeeds.find((n) => n.regionId === regionId);
        if (exists) {
          return { ...c, regionNeeds: c.regionNeeds.map((n) => n.regionId === regionId ? { ...n, need } : n) };
        }
        return { ...c, regionNeeds: [...c.regionNeeds, { regionId, need }] };
      })
    );
  }

  return (
    <div className="p-5 space-y-5">
      {/* General settings */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <SettingsIcon className="w-4 h-4 text-slate-500" />
          <h3 className="text-sm font-bold text-slate-700">Pengaturan Umum</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Pasokan Harian Default (liter)</label>
            <input
              type="number"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              value={localSettings.defaultDailySupply}
              min={0}
              onChange={(e) => setLocalSettings({ ...localSettings, defaultDailySupply: parseInt(e.target.value) || 0 })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Jumlah Hari Maksimum</label>
            <input
              type="number"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              value={localSettings.maxDays}
              min={1}
              max={30}
              onChange={(e) => setLocalSettings({ ...localSettings, maxDays: parseInt(e.target.value) || 7 })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Kecepatan Animasi (ms)</label>
            <input
              type="number"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              value={localSettings.animationSpeed}
              min={100}
              step={100}
              onChange={(e) => setLocalSettings({ ...localSettings, animationSpeed: parseInt(e.target.value) || 800 })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Strategi Alokasi Blok</label>
            <select
              className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-300"
              value={localSettings.fitStrategy ?? 'worst_fit'}
              onChange={(e) => setLocalSettings({ ...localSettings, fitStrategy: e.target.value as any })}
            >
              <option value="worst_fit">Worst-Fit</option>
              <option value="first_fit">First-Fit</option>
              <option value="best_fit">Best-Fit</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Quantum per Giliran (liter, 0 = penuh)</label>
            <input
              type="number"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              value={localSettings.quantum ?? 0}
              min={0}
              step={500}
              onChange={(e) => setLocalSettings({ ...localSettings, quantum: Math.max(0, parseInt(e.target.value) || 0) })}
            />
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(localSettings.rotateQueue)}
                onChange={(e) => setLocalSettings({ ...localSettings, rotateQueue: e.target.checked })}
                className="w-4 h-4 rounded text-primary-600"
              />
              <span className="text-sm font-medium text-slate-700">Rotasi Antrean Harian</span>
            </label>
          </div>
        </div>
      </div>

      {/* Daily config table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-700">Konfigurasi Kebutuhan Harian</h3>
            <p className="text-xs text-slate-400 mt-0.5">Data awal dari paper akademik (dapat diubah)</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          {[1, 2].map((day) => {
            const cfg = getConfigForDay(day);
            if (!cfg) return null;
            return (
              <div key={day} className="border-b border-slate-100 last:border-0">
                <div className="px-5 py-3 bg-slate-50 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700">Hari {day}</span>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-slate-500">Pasokan tambahan:</label>
                    <input
                      type="number"
                      className="w-28 px-2.5 py-1 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                      value={cfg.additionalSupply}
                      min={0}
                      onChange={(e) => updateConfigSupply(day, parseInt(e.target.value) || 0)}
                    />
                    <span className="text-xs text-slate-500">liter</span>
                  </div>
                </div>
                <div className="px-5 py-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {regions.map((r) => {
                      const needEntry = cfg.regionNeeds.find((n) => n.regionId === r.id);
                      return (
                        <div key={r.id}>
                          <label className="block text-xs font-medium text-slate-600 mb-1">{r.name}</label>
                          <input
                            type="number"
                            className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                            value={needEntry?.need ?? r.dailyNeed}
                            min={0}
                            onChange={(e) => updateConfigNeed(day, r.id, parseInt(e.target.value) || 0)}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Info card */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3">
        <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-700">
          <p className="font-semibold mb-1">Tentang Data yang Disimpan</p>
          <p className="text-blue-600">
            Seluruh data (blok, wilayah, riwayat simulasi) disimpan di <code className="bg-blue-100 px-1 rounded">localStorage</code> browser
            secara lokal. Data tidak dikirim ke server manapun. Data akan tetap ada setelah halaman di-refresh,
            namun akan hilang jika cache browser dibersihkan.
          </p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-semibold hover:bg-primary-700 transition-colors"
        >
          <Save className="w-4 h-4" />
          Simpan Pengaturan
        </button>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 px-5 py-2.5 border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export Hasil ke CSV
        </button>
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-5 py-2.5 border border-red-200 text-red-600 bg-red-50 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Reset ke Data Paper
        </button>
      </div>
    </div>
  );
}
