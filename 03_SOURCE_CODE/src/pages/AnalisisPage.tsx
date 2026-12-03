import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line, PieChart, Pie, Cell,
} from 'recharts';
import { useSimStore, DEFAULT_BLOCKS, DEFAULT_REGIONS, DEFAULT_DAILY_CONFIGS } from '../store/simStore';
import { compareAllStrategies } from '../algorithms/simulation';
import { fmtLiter } from '../utils/helpers';
import { Info, Play } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AnalisisPage() {
  const { history, regions, blocks, settings, updateSettings, resetSimulation, setActiveMenu } = useSimStore();

  const benchmarkRows = compareAllStrategies(
    DEFAULT_BLOCKS,
    DEFAULT_REGIONS,
    DEFAULT_DAILY_CONFIGS,
    5000
  );

  function handleApplyScheme(row: typeof benchmarkRows[number]) {
    resetSimulation();
    updateSettings({
      fitStrategy: row.options.fitStrategy,
      quantum: row.options.quantum,
      rotateQueue: row.options.rotateQueue,
    });
    setActiveMenu('simulasi');
    toast.success(`Skema ${row.schemeLabel} (${row.strategyLabel}) diterapkan. Klik Jalankan 2 Hari untuk menguji.`);
  }

  // --- Metrics per day ---
  const dayMetrics = history.map((h) => ({
    name: `Hari ${h.day}`,
    kebutuhan: h.totalNeed,
    tersalurkan: h.totalDistributed,
    tunggakan: h.totalBacklog,
    pct: h.totalNeed > 0 ? Math.round((h.totalDistributed / h.totalNeed) * 100) : 0,
  }));

  // --- Cumulative ---
  const totalDist = history.reduce((s, h) => s + h.totalDistributed, 0);
  const finalBacklogTotal = history[history.length - 1]?.totalBacklog ?? 0;
  const cumulativeDemand = totalDist + finalBacklogTotal;
  const overallPctExact =
    cumulativeDemand > 0
      ? ((totalDist / cumulativeDemand) * 100).toLocaleString('id-ID', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : '0,00';

  // --- Region analysis ---
  const regionAnalysis = regions.map((r) => {
    let totalServed = 0;
    let totalNeeded = 0;
    let zeroDays = 0;
    history.forEach((h) => {
      const rr = h.regionResults.find((x) => x.regionId === r.id);
      if (rr) {
        totalNeeded += rr.needBase;
        totalServed += rr.distributed;
        if (rr.distributed === 0) zeroDays++;
      }
    });
    const lastRr = history[history.length - 1]?.regionResults.find((x) => x.regionId === r.id);
    const finalBacklog = lastRr?.backlogAfter ?? 0;
    const effectiveTotal = totalServed + finalBacklog;
    return {
      name: r.name,
      totalNeeded: effectiveTotal,
      totalServed,
      finalBacklog,
      failCount: zeroDays,
      fulfillPct: effectiveTotal > 0 ? Math.round((totalServed / effectiveTotal) * 100) : 0,
    };
  });

  // --- Block utilization ---
  const blockUtil = blocks.map((b) => {
    const used = history.reduce((s, h) => {
      return s + h.turns
        .filter((t) => t.selectedBlock === b.id)
        .reduce((ss, t) => ss + t.distributed, 0);
    }, 0);
    return { name: b.name, totalDisalurkan: used, kapasitas: b.maxCapacity };
  });

  const pieFulfill = [
    { name: 'Terpenuhi', value: totalDist, color: '#06b6d4' },
    { name: 'Tunggakan Akhir', value: history[history.length - 1]?.totalBacklog ?? 0, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  const regionRadar = regionAnalysis.map((r) => ({ subject: r.name, pemenuhan: r.fulfillPct }));
  const worstRegion = [...regionAnalysis].sort((a, b) => b.failCount - a.failCount || b.finalBacklog - a.finalBacklog)[0];

  return (
    <div className="p-5 space-y-6">
      {/* Info banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
        <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-amber-800">
          Halaman ini menyajikan metrik simulasi aktif sekaligus <strong>uji pembanding otomatis</strong> antara{' '}
          <strong>Worst-Fit, First-Fit, dan Best-Fit</strong> pada skema dasar maupun skema revisi (Quantum 2.000 L &amp; Rotasi Antrean).
        </p>
      </div>

      {history.length > 0 ? (
        <>
          {/* Summary metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              {
                label: 'Total Tersalurkan',
                value: fmtLiter(totalDist),
                sub: `${overallPctExact}% kebutuhan baru (${fmtLiter(totalDist)} / ${fmtLiter(cumulativeDemand)})`,
                color: 'text-cyan-600',
              },
              {
                label: 'Tunggakan Akhir',
                value: fmtLiter(history[history.length - 1]?.totalBacklog ?? 0),
                sub: `Sisa stok blok: ${fmtLiter(history[history.length - 1]?.blockStates.reduce((s, b) => s + b.currentStock, 0) ?? 0)}`,
                color: 'text-red-500',
              },
              {
                label: 'Total Periode',
                value: String(history.length),
                sub: settings.quantum > 0 ? `Quantum ${fmtLiter(settings.quantum)}` : 'Tanpa Quantum',
                color: 'text-primary-600',
              },
              {
                label: 'Hari Tanpa Air (Starvation)',
                value: worstRegion && worstRegion.failCount > 0 ? worstRegion.name : 'Tidak Ada',
                sub: worstRegion && worstRegion.failCount > 0 ? `${worstRegion.failCount} hari menerima 0 L` : 'Semua wilayah terlayani',
                color: worstRegion && worstRegion.failCount >= 2 ? 'text-red-600' : 'text-emerald-600',
              },
            ].map((item) => (
              <div key={item.label} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
                <p className="text-xs text-slate-500 mb-1">{item.label}</p>
                <p className={`text-2xl font-bold ${item.color}`}>{item.value}</p>
                <p className="text-xs text-slate-400 mt-0.5">{item.sub}</p>
              </div>
            ))}
          </div>

          {/* Fulfillment pie + daily bar */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
              <h4 className="text-sm font-semibold text-slate-700 mb-1">Proporsi Tersalurkan vs Tunggakan Akhir</h4>
              <p className="text-xs text-slate-400 mb-4">
                Akumulasi air tersalurkan dibanding sisa tunggakan akhir periode
              </p>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={pieFulfill}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${Math.round((percent ?? 0) * 100)}%`}
                  >
                    {pieFulfill.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => fmtLiter(Number(v))} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
              <h4 className="text-sm font-semibold text-slate-700 mb-4">Tren Distribusi Harian</h4>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={dayMetrics}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip formatter={(v) => fmtLiter(Number(v))} />
                  <Legend />
                  <Bar dataKey="tersalurkan" name="Tersalurkan" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="tunggakan" name="Tunggakan" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pct line + Region analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
              <h4 className="text-sm font-semibold text-slate-700 mb-4">Persentase Pemenuhan per Hari</h4>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={dayMetrics}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip formatter={(v: any) => `${v}%`} />
                  <Line type="monotone" dataKey="pct" name="Pemenuhan (%)" stroke="#06b6d4" strokeWidth={2.5} dot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
              <h4 className="text-sm font-semibold text-slate-700 mb-4">Pemenuhan per Wilayah (Radar)</h4>
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={regionRadar}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar name="Pemenuhan %" dataKey="pemenuhan" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.25} />
                  <Tooltip formatter={(v: any) => `${v}%`} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Region & block tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100">
                <h4 className="text-sm font-semibold text-slate-700">Analisis per Wilayah</h4>
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500">Wilayah</th>
                    <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-500">Total Beban</th>
                    <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-500">Tersalurkan</th>
                    <th className="px-4 py-2.5 text-center text-xs font-semibold text-slate-500">Hari 0 L</th>
                    <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-500">%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {regionAnalysis.map((r) => (
                    <tr key={r.name} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-medium text-slate-800">{r.name}</td>
                      <td className="px-4 py-2.5 text-right text-slate-600">{fmtLiter(r.totalNeeded)}</td>
                      <td className="px-4 py-2.5 text-right text-emerald-700 font-medium">{fmtLiter(r.totalServed)}</td>
                      <td className="px-4 py-2.5 text-center">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${r.failCount > 0 ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                          {r.failCount}×
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <span className={`font-bold text-sm ${r.fulfillPct >= 80 ? 'text-emerald-600' : r.fulfillPct >= 50 ? 'text-amber-600' : 'text-red-500'}`}>
                          {r.fulfillPct}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100">
                <h4 className="text-sm font-semibold text-slate-700">Pemanfaatan Blok Persediaan</h4>
              </div>
              <div className="p-4">
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={blockUtil} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis type="number" tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} width={55} />
                    <Tooltip formatter={(v: any) => fmtLiter(Number(v))} />
                    <Bar dataKey="totalDisalurkan" name="Total Disalurkan" fill="#06b6d4" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-xl border border-dashed border-slate-200 p-8 text-center">
          <p className="text-slate-500 text-sm">
            Simulasi interaktif belum dijalankan. Anda dapat meninjau tabel komparasi 9 kombinasi algoritma di bawah atau menekan tombol <strong>Uji</strong> untuk menjalankan skema tertentu.
          </p>
        </div>
      )}

      {/* Comparative Benchmark Table: Worst-Fit vs First-Fit vs Best-Fit */}
      <div id="komparasi-algoritma" className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              Komparasi Strategi Alokasi: Worst-Fit vs First-Fit vs Best-Fit (Skenario 2 Hari Paper)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Perbandingan total distribusi, sisa blok (fragmentasi eksternal), dan pemerataan tunggakan pada 3 skema Round Robin
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Skema Round Robin</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Strategi Blok</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Hari 1</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Hari 2</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Total Salur</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Tunggakan Akhir</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Sisa Blok Hari 1</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Sisa Blok Hari 2</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {benchmarkRows.map((row) => {
                const isRecommended = row.schemeKey === 'q2000_rot' && row.strategy === 'worst_fit';
                return (
                  <tr
                    key={`${row.schemeKey}-${row.strategy}`}
                    className={isRecommended ? 'bg-cyan-50/50 hover:bg-cyan-50' : 'hover:bg-slate-50'}
                  >
                    <td className="px-4 py-2.5 font-medium text-slate-800 whitespace-nowrap">
                      {row.schemeLabel}
                      {isRecommended && (
                        <span className="ml-2 px-2 py-0.5 text-[10px] font-bold bg-cyan-600 text-white rounded-full">
                          Model Revisi
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-slate-700 whitespace-nowrap">{row.strategyLabel}</td>
                    <td className="px-4 py-2.5 text-right text-slate-600 whitespace-nowrap">{fmtLiter(row.day1Distributed)}</td>
                    <td className="px-4 py-2.5 text-right text-slate-600 whitespace-nowrap">{fmtLiter(row.day2Distributed)}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-emerald-700 whitespace-nowrap">
                      {fmtLiter(row.totalDistributed)}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-700">
                      <span className="font-semibold text-red-600">{fmtLiter(row.finalBacklog)}</span>
                      <span className="text-slate-500 block">{row.finalBacklogDetail}</span>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-600 whitespace-nowrap">{row.day1RemainingDetail}</td>
                    <td className="px-4 py-2.5 text-xs text-slate-600 whitespace-nowrap">{row.day2RemainingDetail}</td>
                    <td className="px-4 py-2.5 text-center">
                      <button
                        onClick={() => handleApplyScheme(row)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-200 hover:border-primary-400 hover:text-primary-700 rounded-lg text-xs font-semibold text-slate-600 transition-colors"
                      >
                        <Play className="w-3 h-3" />
                        Uji
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
