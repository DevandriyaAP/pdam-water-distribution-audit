import React, { useState } from 'react';
import { Trash2, ChevronDown, ChevronUp, AlertCircle, Calendar, RefreshCw } from 'lucide-react';
import { useSimStore } from '../store/simStore';
import { fmtLiter, getStatusBadge, getStrategyLabel } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function RiwayatPage() {
  const { history, blocks, deleteHistory, clearHistory } = useSimStore();
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const sorted = [...history].sort((a, b) => b.day - a.day);

  function handleDeleteDay(day: number) {
    deleteHistory(day);
    toast.success(`Riwayat Hari ${day} dihapus.`);
  }

  function handleClearAll() {
    clearHistory();
    setShowClearConfirm(false);
    toast.success('Seluruh riwayat dihapus.');
  }

  if (sorted.length === 0) {
    return (
      <div className="p-5">
        <div className="bg-white rounded-xl border border-dashed border-slate-200 p-16 text-center">
          <Calendar className="w-12 h-12 mx-auto text-slate-200 mb-3" />
          <p className="text-slate-500 font-medium">Belum ada riwayat simulasi.</p>
          <p className="text-slate-400 text-sm mt-1">Jalankan simulasi terlebih dahulu di menu Simulasi Distribusi.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-800">Riwayat Simulasi</h2>
          <p className="text-sm text-slate-500">{sorted.length} periode tersimpan (localStorage)</p>
        </div>
        <button
          onClick={() => setShowClearConfirm(true)}
          className="flex items-center gap-2 px-3 py-2 border border-red-200 text-red-500 bg-red-50 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Hapus Semua
        </button>
      </div>

      {/* Summary grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Periode', value: String(sorted.length), sub: 'siklus tersimpan' },
          {
            label: 'Total Tersalurkan',
            value: fmtLiter(sorted.reduce((s, h) => s + h.totalDistributed, 0)),
            sub: 'kumulatif seluruh periode',
          },
          { label: 'Tunggakan Akhir', value: fmtLiter(sorted[0]?.totalBacklog ?? 0), sub: `akhir Hari ${sorted[0]?.day ?? '-'}` },
          {
            label: 'Pemenuhan Beban Bruto',
            value: (() => {
              const totalNeed = sorted.reduce((s, h) => s + h.totalNeed, 0);
              const totalDist = sorted.reduce((s, h) => s + h.totalDistributed, 0);
              return totalNeed > 0
                ? `${((totalDist / totalNeed) * 100).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`
                : '–';
            })(),
            sub: (() => {
              const totalNeed = sorted.reduce((s, h) => s + h.totalNeed, 0);
              const totalDist = sorted.reduce((s, h) => s + h.totalDistributed, 0);
              return `${fmtLiter(totalDist)} / ${fmtLiter(totalNeed)} (+tunggakan bawaan)`;
            })(),
          },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <p className="text-xs text-slate-500 mb-1">{item.label}</p>
            <p className="text-xl font-bold text-slate-800">{item.value}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">{item.sub}</p>
          </div>
        ))}
      </div>

      {/* History list */}
      <div className="space-y-3">
        {sorted.map((h) => {
          const isExpanded = expandedDay === h.day;
          const pctFulfilled = h.totalNeed > 0 ? Math.round((h.totalDistributed / h.totalNeed) * 100) : 0;
          const servedCount = h.regionResults.filter((r) => r.distributed > 0).length;

          return (
            <div key={h.day} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              {/* Row header */}
              <div className="flex items-center gap-4 px-5 py-4">
                <div className="w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                  H{h.day}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap gap-4 text-sm">
                    <span className="text-slate-700">
                      Kebutuhan: <strong>{fmtLiter(h.totalNeed)}</strong>
                    </span>
                    <span className="text-emerald-700">
                      Tersalurkan: <strong>{fmtLiter(h.totalDistributed)}</strong>
                    </span>
                    {h.totalBacklog > 0 && (
                      <span className="text-red-500">
                        Tunggakan: <strong>{fmtLiter(h.totalBacklog)}</strong>
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex-1 max-w-48 bg-slate-100 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full ${pctFulfilled >= 80 ? 'bg-emerald-500' : pctFulfilled >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                        style={{ width: `${pctFulfilled}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-500">{pctFulfilled}% terpenuhi</span>
                    <span className="text-xs text-slate-400">· {servedCount}/{h.regionResults.length} wilayah menerima air</span>
                    {h.options && (
                      <span className="text-xs text-primary-600 font-medium">
                        · {getStrategyLabel(h.options.fitStrategy)}
                        {h.options.quantum > 0 ? ` (Q=${fmtLiter(h.options.quantum)}${h.options.rotateQueue ? ', Rotasi' : ''})` : ''}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleDeleteDay(h.day)}
                    className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setExpandedDay(isExpanded ? null : h.day)}
                    className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Expanded detail */}
              {isExpanded && (
                <div className="border-t border-slate-100 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Wilayah</th>
                        <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-500 uppercase">Kebutuhan Dasar</th>
                        <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-500 uppercase">Tunggakan Sebelum</th>
                        <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-500 uppercase">Total</th>
                        <th className="px-4 py-2.5 text-center text-xs font-semibold text-slate-500 uppercase">Blok</th>
                        <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-500 uppercase">Tersalurkan</th>
                        <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-500 uppercase">Tunggakan Baru</th>
                        <th className="px-4 py-2.5 text-center text-xs font-semibold text-slate-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {h.regionResults.map((rr) => {
                        const { label, cls } = getStatusBadge(rr.status);
                        const usedBlocks = Array.from(
                          new Set(
                            h.turns
                              .filter((t) => t.regionId === rr.regionId && t.selectedBlock)
                              .map((t) => blocks.find((b) => b.id === t.selectedBlock)?.name ?? t.selectedBlock!.toUpperCase())
                          )
                        );
                        return (
                          <tr key={rr.regionId} className="hover:bg-slate-50">
                            <td className="px-4 py-2.5 font-medium text-slate-800">{rr.regionName}</td>
                            <td className="px-4 py-2.5 text-right text-slate-600">{fmtLiter(rr.needBase)}</td>
                            <td className="px-4 py-2.5 text-right">
                              <span className={rr.backlogBefore ? 'text-red-500' : 'text-slate-400'}>
                                {fmtLiter(rr.backlogBefore)}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold text-slate-800">{fmtLiter(rr.totalNeed)}</td>
                            <td className="px-4 py-2.5 text-center">
                              {usedBlocks.length > 0 ? (
                                <span className="px-2 py-0.5 bg-cyan-50 text-cyan-700 text-xs font-bold rounded border border-cyan-200">
                                  {usedBlocks.join(', ')}
                                </span>
                              ) : (
                                <span className="text-slate-400 text-xs">–</span>
                              )}
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold text-emerald-700">{fmtLiter(rr.distributed)}</td>
                            <td className="px-4 py-2.5 text-right">
                              <span className={rr.backlogAfter > 0 ? 'text-red-500 font-semibold' : 'text-slate-400'}>
                                {fmtLiter(rr.backlogAfter)}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-center">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>{label}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {/* Block states */}
                  <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex flex-wrap gap-3 text-xs text-slate-600">
                    <span className="font-semibold text-slate-500">Sisa Blok:</span>
                    {h.blockStates.map((b) => (
                      <span key={b.id}>{b.name}: <strong>{fmtLiter(b.currentStock)}</strong></span>
                    ))}
                    {h.additionalSupply > 0 && (
                      <span className="text-amber-600">Pasokan tambahan: <strong>{fmtLiter(h.additionalSupply)}</strong></span>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Clear confirm modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <p className="font-bold text-slate-800">Hapus Semua Riwayat?</p>
                <p className="text-sm text-slate-500">Semua data periode akan dihapus secara permanen.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                onClick={handleClearAll}
                className="flex-1 px-4 py-2.5 bg-red-500 text-white rounded-lg text-sm font-semibold hover:bg-red-600"
              >
                Hapus Semua
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
