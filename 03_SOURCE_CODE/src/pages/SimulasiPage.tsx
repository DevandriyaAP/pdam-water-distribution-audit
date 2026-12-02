import React, { useState } from 'react';
import {
  Play, FastForward, RotateCcw, RefreshCw,
  ChevronRight, Droplets, Sliders,
} from 'lucide-react';
import WaterTank from '../components/WaterTank';
import { useSimStore } from '../store/simStore';
import { fmtLiter, getStatusBadge, getStrategyLabel } from '../utils/helpers';
import { getRotatedQueue } from '../algorithms/simulation';
import type { FitStrategy } from '../types';
import toast from 'react-hot-toast';

export default function SimulasiPage() {
  const {
    blocks, regions, logs, history, currentDay,
    dailyConfigs, settings, updateSettings,
    runNextDay, resetSimulation, resetToDefaults, applyPreset, clearLogs,
  } = useSimStore();

  const [logFilter, setLogFilter] = useState<string>('all');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const lastResult = history[history.length - 1];
  const viewResult = selectedDay != null
    ? history.find((h) => h.day === selectedDay) ?? lastResult
    : lastResult;

  const isRevisedPreset =
    settings.fitStrategy === 'worst_fit' &&
    settings.quantum === 2000 &&
    settings.rotateQueue === true;
  const isBasePreset =
    settings.fitStrategy === 'worst_fit' &&
    (settings.quantum ?? 0) === 0 &&
    !settings.rotateQueue;

  function handleNextDay() {
    runNextDay();
    toast.success(`Hari ${currentDay} berhasil disimulasikan!`);
    setSelectedDay(null);
  }

  function handleRunTwoDays() {
    let day = useSimStore.getState().currentDay;
    const target = Math.max(2, day);
    while (day <= target) {
      useSimStore.getState().runNextDay();
      day++;
    }
    setSelectedDay(null);
    toast.success('Simulasi 2 hari paper selesai!');
  }

  function handleRunToEnd() {
    const { settings } = useSimStore.getState();
    let day = useSimStore.getState().currentDay;
    const max = settings.maxDays;
    while (day <= max) {
      useSimStore.getState().runNextDay();
      day++;
    }
    toast.success('Simulasi selesai!');
  }

  function handleReset() {
    resetSimulation();
    clearLogs();
    setSelectedDay(null);
    toast('Simulasi direset ke Hari 1.', { icon: '↺' });
  }

  function handleResetDefaults() {
    resetToDefaults();
    setSelectedDay(null);
    toast('Data direset ke Model Dasar Paper.', { icon: '↺' });
  }

  function handleSelectPreset(preset: 'paper_base' | 'paper_revised') {
    applyPreset(preset);
    setSelectedDay(null);
    toast.success(
      preset === 'paper_revised'
        ? 'Skema Revisi aktif: Quantum 2.000 L + Rotasi Antrean + Worst-Fit'
        : 'Skema Dasar Paper aktif: Tanpa Quantum + Worst-Fit'
    );
  }

  const filteredLogs = logs.filter((l) => {
    if (logFilter === 'all') return true;
    return l.type === logFilter;
  });

  const logTypeColors: Record<string, string> = {
    info: 'text-slate-400',
    round_robin: 'text-primary-400',
    worst_fit: 'text-violet-400',
    distribusi: 'text-emerald-400',
    pembaruan: 'text-cyan-400',
    error: 'text-red-400',
    supply: 'text-amber-400',
  };

  const getDayConfig = (day: number) => {
    const cfg = dailyConfigs.find((c) => c.day === day);
    return cfg ?? {
      day,
      additionalSupply: settings.defaultDailySupply,
      regionNeeds: regions.map((r) => ({ regionId: r.id, need: r.dailyNeed })),
    };
  };

  const queueForCurrentDay = getRotatedQueue(regions, currentDay, Boolean(settings.rotateQueue));
  const viewHasQuantum = (viewResult?.options?.quantum ?? 0) > 0;

  return (
    <div className="p-5 space-y-5">
      {/* Control panel */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-800">Panel Kontrol Simulasi</h3>
            <p className="text-sm text-slate-500">
              Hari aktif: <strong>{currentDay}</strong> | Periode selesai: {history.length} | Strategi:{' '}
              <strong>{getStrategyLabel(settings.fitStrategy)}</strong>
              {settings.quantum > 0 ? ` · Quantum ${fmtLiter(settings.quantum)}` : ' · Tanpa Quantum'}
              {settings.rotateQueue ? ' · Rotasi Antrean' : ''}
            </p>
          </div>
          {lastResult && (
            <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 text-sm font-semibold rounded-lg border border-emerald-200">
              Hari {lastResult.day} selesai
            </span>
          )}
        </div>

        {/* Preset & Algorithm Parameters */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 uppercase tracking-wide">
              <Sliders className="w-3.5 h-3.5 text-primary-600" />
              Konfigurasi Algoritma &amp; Mitigasi Starvation
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleSelectPreset('paper_base')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  isBasePreset
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Preset: Model Dasar Paper
              </button>
              <button
                onClick={() => handleSelectPreset('paper_revised')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  isRevisedPreset
                    ? 'bg-cyan-600 text-white border-cyan-600'
                    : 'bg-white text-cyan-700 border-cyan-200 hover:bg-cyan-50'
                }`}
              >
                Preset: Revisi Quantum 2.000 L + Rotasi
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Strategi Alokasi Blok</label>
              <select
                value={settings.fitStrategy ?? 'worst_fit'}
                onChange={(e) => updateSettings({ fitStrategy: e.target.value as FitStrategy })}
                className="w-full px-3 py-2 bg-white rounded-lg border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300"
              >
                <option value="worst_fit">Worst-Fit (Stok Terbesar)</option>
                <option value="first_fit">First-Fit (Urutan Pertama A-B-C)</option>
                <option value="best_fit">Best-Fit (Stok Terkecil Mencukupi)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Quantum per Giliran (0 = Tanpa Batas)
              </label>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={settings.quantum ?? 0}
                  onChange={(e) => updateSettings({ quantum: Math.max(0, parseInt(e.target.value) || 0) })}
                  className="w-full px-3 py-2 bg-white rounded-lg border border-slate-200 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300"
                />
                <button
                  type="button"
                  onClick={() => updateSettings({ quantum: settings.quantum === 2000 ? 0 : 2000 })}
                  className="px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 whitespace-nowrap"
                >
                  {settings.quantum === 2000 ? 'Set 0' : '2.000 L'}
                </button>
              </div>
            </div>

            <div className="flex items-end">
              <label className="flex items-center gap-2.5 w-full px-3 py-2 bg-white rounded-lg border border-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(settings.rotateQueue)}
                  onChange={(e) => updateSettings({ rotateQueue: e.target.checked })}
                  className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <div className="leading-tight">
                  <span className="block text-sm font-medium text-slate-700">Rotasi Antrean Harian</span>
                  <span className="block text-[11px] text-slate-400">Geser urutan awal tiap periode</span>
                </div>
              </label>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleNextDay}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 text-white rounded-lg text-sm font-semibold hover:bg-slate-900 transition-colors"
          >
            <Play className="w-4 h-4" />
            Jalankan Hari {currentDay}
          </button>
          {currentDay <= 2 && (
            <button
              onClick={handleRunTwoDays}
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors"
            >
              <FastForward className="w-4 h-4" />
              Jalankan 2 Hari (Skenario Paper)
            </button>
          )}
          <button
            onClick={handleRunToEnd}
            className="flex items-center gap-2 px-4 py-2.5 bg-cyan-600 text-white rounded-lg text-sm font-semibold hover:bg-cyan-700 transition-colors"
          >
            <FastForward className="w-4 h-4" />
            Jalankan Semua Hari
          </button>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Simulasi
          </button>
          <button
            onClick={handleResetDefaults}
            className="flex items-center gap-2 px-4 py-2.5 border border-amber-200 text-amber-700 bg-amber-50 rounded-lg text-sm font-medium hover:bg-amber-100 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Reset ke Data Paper
          </button>
        </div>
      </div>

      {/* Block tanks */}
      <div>
        <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wider mb-3">
          {viewResult ? `Kondisi Blok Awal Hari ${viewResult.day} (Setelah Pasokan)` : 'Status Blok Saat Ini'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {(viewResult?.blockStatesAfterSupply ?? blocks).map((b) => (
            <WaterTank key={b.id} block={b} size="md" />
          ))}
        </div>
      </div>

      {/* Queue visualization */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-sm font-bold text-slate-700">
            Antrean Round Robin · Hari {currentDay}
            {settings.rotateQueue && currentDay > 1 && (
              <span className="ml-2 text-xs font-medium text-primary-600 bg-primary-50 px-2 py-0.5 rounded-md border border-primary-100">
                Rotasi Aktif
              </span>
            )}
          </h3>
          {settings.quantum > 0 && (
            <span className="text-xs font-medium text-slate-500">
              Kuota maksimum per giliran: <strong className="text-slate-700">{fmtLiter(settings.quantum)}</strong>
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          {queueForCurrentDay.map((r, i, arr) => {
            const cfg = getDayConfig(currentDay);
            const needEntry = cfg.regionNeeds.find((n) => n.regionId === r.id);
            const baseNeed = needEntry?.need ?? r.dailyNeed;
            const totalNeed = baseNeed + r.backlog;
            return (
              <React.Fragment key={r.id}>
                <div className="flex flex-col items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 min-w-36">
                  <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center text-sm font-bold">
                    {i + 1}
                  </div>
                  <p className="text-sm font-semibold text-slate-800">{r.name}</p>
                  <p className="text-xs text-slate-500">
                    {fmtLiter(baseNeed)}
                    {r.backlog > 0 && (
                      <span className="text-red-500"> +{fmtLiter(r.backlog)}</span>
                    )}
                  </p>
                  <p className="text-xs font-bold text-primary-700">Total: {fmtLiter(totalNeed)}</p>
                  {r.backlog > 0 && (
                    <span className="text-xs px-2 py-0.5 bg-red-50 text-red-600 rounded-full border border-red-200">
                      Ada Tunggakan
                    </span>
                  )}
                </div>
                {i < arr.length - 1 && (
                  <ChevronRight className="w-5 h-5 text-slate-300 flex-shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Day selector + Result table */}
      {history.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center gap-3">
            <div className="flex-1">
              <h3 className="text-sm font-bold text-slate-700">Hasil Distribusi per Giliran</h3>
              {viewResult?.options && (
                <p className="text-xs text-slate-500 mt-0.5">
                  Skema: <strong>{getStrategyLabel(viewResult.options.fitStrategy)}</strong>
                  {' · '}
                  {viewResult.options.quantum > 0 ? `Quantum ${fmtLiter(viewResult.options.quantum)}` : 'Tanpa Quantum'}
                  {viewResult.options.rotateQueue ? ' · Rotasi Antrean' : ''}
                </p>
              )}
            </div>
            <div className="flex gap-2 flex-wrap">
              {history.map((h) => (
                <button
                  key={h.day}
                  onClick={() => setSelectedDay(h.day)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    (selectedDay ?? history[history.length - 1]?.day) === h.day
                      ? 'bg-cyan-600 text-white'
                      : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Hari {h.day}
                </button>
              ))}
            </div>
          </div>

          {viewResult && (
            <>
              {/* Summary strip */}
              <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex flex-wrap gap-4 text-xs">
                <span className="text-slate-600">Total kebutuhan: <strong>{fmtLiter(viewResult.totalNeed)}</strong></span>
                <span className="text-emerald-700">Tersalurkan: <strong>{fmtLiter(viewResult.totalDistributed)}</strong></span>
                <span className="text-red-600">Tunggakan akhir: <strong>{fmtLiter(viewResult.totalBacklog)}</strong></span>
                {viewResult.additionalSupply > 0 && (
                  <span className="text-amber-700">Pasokan tambahan: <strong>{fmtLiter(viewResult.additionalSupply)}</strong></span>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      {viewHasQuantum && (
                        <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Putaran</th>
                      )}
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Wilayah</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">
                        {viewHasQuantum ? 'Jatah Giliran' : 'Kebutuhan'}
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Blok Terpilih</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Tersalurkan</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">
                        {viewHasQuantum ? 'Sisa Kebutuhan' : 'Tunggakan Baru'}
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Sisa Stok Blok</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {viewResult.turns.map((t, idx) => {
                      const { label, cls } = getStatusBadge(t.status);
                      const blockName = t.selectedBlock
                        ? blocks.find((b) => b.id === t.selectedBlock)?.name ?? t.selectedBlock.toUpperCase()
                        : '–';
                      return (
                        <tr key={`${t.round ?? 1}-${t.regionId}-${idx}`} className="hover:bg-slate-50">
                          {viewHasQuantum && (
                            <td className="px-4 py-2.5 text-center text-xs font-bold text-slate-500">
                              {t.round ?? 1}
                            </td>
                          )}
                          <td className="px-4 py-2.5 font-semibold text-slate-800">{t.regionName}</td>
                          <td className="px-4 py-2.5 text-right font-medium text-slate-700">{fmtLiter(t.need)}</td>
                          <td className="px-4 py-2.5 text-center">
                            {t.selectedBlock ? (
                              <span className="px-2.5 py-1 bg-cyan-50 text-cyan-700 text-xs font-bold rounded-lg border border-cyan-200">
                                {blockName}
                              </span>
                            ) : (
                              <span className="text-slate-400 text-xs">–</span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-right font-semibold text-emerald-700">
                            {fmtLiter(t.distributed)}
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <span className={`font-semibold ${t.newBacklog > 0 ? 'text-red-500' : 'text-slate-400'}`}>
                              {fmtLiter(t.newBacklog)}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-right text-slate-500 text-xs">
                            {t.blockSnapshotAfter
                              ? t.blockSnapshotAfter.map((bs) => `${bs.name.replace('Blok ', '')}:${(bs.stock / 1000).toFixed(0)}k`).join(' / ')
                              : t.selectedBlock ? fmtLiter(t.blockStockAfter) : '–'}
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${cls}`}>
                              {label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Per-region summary when multi-round quantum is active */}
              {viewHasQuantum && (
                <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5">
                    Rekap Akhir Wilayah Hari {viewResult.day}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {viewResult.regionResults.map((rr) => (
                      <div key={rr.regionId} className="bg-white rounded-lg px-3 py-2 border border-slate-200 text-xs">
                        <div className="flex items-center justify-between font-bold text-slate-700 mb-0.5">
                          <span>{rr.regionName}</span>
                          <span className={rr.backlogAfter === 0 ? 'text-emerald-600' : 'text-amber-600'}>
                            {fmtLiter(rr.distributed)} / {fmtLiter(rr.totalNeed)}
                          </span>
                        </div>
                        <p className="text-slate-400">
                          Tunggakan akhir: <strong className={rr.backlogAfter > 0 ? 'text-red-500' : 'text-slate-500'}>{fmtLiter(rr.backlogAfter)}</strong>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Block states after */}
              <div className="px-5 py-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
                  Sisa Stok Blok Akhir Hari {viewResult.day}
                </p>
                <div className="flex flex-wrap gap-3">
                  {viewResult.blockStates.map((b) => {
                    const pct = b.maxCapacity > 0 ? Math.round((b.currentStock / b.maxCapacity) * 100) : 0;
                    return (
                      <div key={b.id} className="flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-2 border border-slate-200">
                        <div className={`w-2.5 h-2.5 rounded-full ${pct >= 50 ? 'bg-cyan-500' : pct >= 25 ? 'bg-amber-500' : 'bg-red-500'}`} />
                        <span className="text-sm font-semibold text-slate-700">{b.name}:</span>
                        <span className="text-sm text-slate-600">{fmtLiter(b.currentStock)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {history.length === 0 && (
        <div className="bg-white rounded-xl border border-dashed border-slate-200 p-12 text-center">
          <Droplets className="w-12 h-12 mx-auto text-slate-200 mb-3" />
          <p className="text-slate-500 font-medium">Belum ada hasil simulasi.</p>
          <p className="text-slate-400 text-sm mt-1">Klik <strong>Jalankan Hari {currentDay}</strong> atau <strong>Jalankan 2 Hari</strong> untuk memulai simulasi.</p>
        </div>
      )}

      {/* Log panel */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap items-center gap-3">
          <h3 className="text-sm font-bold text-slate-700 flex-1">Log Simulasi</h3>
          <div className="flex flex-wrap gap-1.5">
            {['all', 'round_robin', 'worst_fit', 'distribusi', 'pembaruan', 'supply', 'error'].map((f) => (
              <button
                key={f}
                onClick={() => setLogFilter(f)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                  logFilter === f
                    ? 'bg-slate-800 text-white'
                    : 'border border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                {f === 'all' ? 'Semua' : f === 'round_robin' ? 'Round Robin' : f === 'worst_fit' ? 'Seleksi Blok' : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <button
            onClick={() => useSimStore.getState().clearLogs()}
            className="text-xs text-red-400 hover:text-red-600 font-medium"
          >
            Hapus Log
          </button>
        </div>

        <div className="h-72 overflow-y-auto font-mono text-xs bg-slate-950 text-slate-300 p-4 space-y-1">
          {filteredLogs.length === 0 ? (
            <p className="text-slate-600 text-center py-8">Log kosong. Jalankan simulasi untuk melihat log.</p>
          ) : (
            [...filteredLogs].reverse().map((log) => (
              <div key={log.id} className={`leading-relaxed ${logTypeColors[log.type] ?? 'text-slate-400'}`}>
                <span className="text-slate-600 mr-2">[{new Date(log.timestamp).toLocaleTimeString('id-ID')}]</span>
                {log.message}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
