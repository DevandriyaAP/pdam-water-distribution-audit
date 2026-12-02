import React, { useState } from 'react';
import { Edit2, Save, X, AlertCircle, Info } from 'lucide-react';
import WaterTank from '../components/WaterTank';
import { useSimStore } from '../store/simStore';
import { fmtLiter } from '../utils/helpers';
import { clamp } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function BlokPage() {
  const { blocks, updateBlock } = useSimStore();
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ maxCapacity: 0, currentStock: 0 });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function openEdit(id: string) {
    const block = blocks.find((b) => b.id === id);
    if (!block) return;
    setEditId(id);
    setEditForm({ maxCapacity: block.maxCapacity, currentStock: block.currentStock });
    setErrors({});
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (editForm.maxCapacity <= 0) e.maxCapacity = 'Kapasitas harus lebih dari 0.';
    if (editForm.currentStock < 0) e.currentStock = 'Persediaan tidak boleh negatif.';
    if (editForm.currentStock > editForm.maxCapacity)
      e.currentStock = 'Persediaan tidak boleh melebihi kapasitas maksimum.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    updateBlock(editId!, {
      maxCapacity: editForm.maxCapacity,
      currentStock: clamp(editForm.currentStock, 0, editForm.maxCapacity),
    });
    setEditId(null);
    toast.success('Data blok persediaan berhasil diperbarui.');
  }

  const totalStock = blocks.reduce((s, b) => s + b.currentStock, 0);
  const totalCap = blocks.reduce((s, b) => s + b.maxCapacity, 0);

  return (
    <div className="p-5 space-y-5">
      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3">
        <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-700">
          <p className="font-semibold mb-1">Tentang Blok Persediaan</p>
          <p className="text-blue-600">
            Terdapat 3 blok persediaan air (A, B, C). Algoritma Worst-Fit memilih blok dengan stok
            terbesar yang mampu memenuhi seluruh kebutuhan wilayah dalam satu giliran.
          </p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Persediaan', value: fmtLiter(totalStock), sub: 'aktual' },
          { label: 'Total Kapasitas', value: fmtLiter(totalCap), sub: 'maksimum' },
          { label: 'Utilisasi', value: totalCap > 0 ? `${Math.round((totalStock / totalCap) * 100)}%` : '–', sub: 'tingkat pengisian' },
          { label: 'Sisa Kapasitas', value: fmtLiter(totalCap - totalStock), sub: 'dapat diisi' },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <p className="text-xs text-slate-500">{item.label}</p>
            <p className="text-xl font-bold text-slate-800 mt-0.5">{item.value}</p>
            <p className="text-xs text-slate-400">{item.sub}</p>
          </div>
        ))}
      </div>

      {/* Tank visual cards */}
      <div>
        <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wider mb-3">Visual Tangki Air</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {blocks.map((b) => (
            <WaterTank key={b.id} block={b} size="lg" />
          ))}
        </div>
      </div>

      {/* Detail table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <h4 className="text-sm font-semibold text-slate-700">Detail Blok Persediaan</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Blok</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Kapasitas Maks</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Persediaan</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Sisa Kapasitas</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wide">Keterisian</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wide">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {blocks.map((b) => {
                const pct = b.maxCapacity > 0 ? Math.round((b.currentStock / b.maxCapacity) * 100) : 0;
                const isEditing = editId === b.id;
                return (
                  <tr key={b.id} className={isEditing ? 'bg-primary-50' : 'hover:bg-slate-50'}>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-cyan-100 flex items-center justify-center text-cyan-700 font-bold text-xs">
                          {b.name.split(' ')[1]}
                        </div>
                        <span className="font-semibold text-slate-800">{b.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right">
                      {isEditing ? (
                        <div>
                          <input
                            type="number"
                            className={`w-28 px-2 py-1.5 border rounded-lg text-sm text-right focus:outline-none focus:ring-2 focus:ring-primary-300 ${errors.maxCapacity ? 'border-red-400' : 'border-slate-200'}`}
                            value={editForm.maxCapacity}
                            min={1}
                            onChange={(e) => setEditForm({ ...editForm, maxCapacity: parseInt(e.target.value) || 0 })}
                          />
                          {errors.maxCapacity && <p className="text-red-500 text-xs mt-1">{errors.maxCapacity}</p>}
                        </div>
                      ) : (
                        <span className="font-medium text-slate-600">{fmtLiter(b.maxCapacity)}</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-right">
                      {isEditing ? (
                        <div>
                          <input
                            type="number"
                            className={`w-28 px-2 py-1.5 border rounded-lg text-sm text-right focus:outline-none focus:ring-2 focus:ring-primary-300 ${errors.currentStock ? 'border-red-400' : 'border-slate-200'}`}
                            value={editForm.currentStock}
                            min={0}
                            max={editForm.maxCapacity}
                            onChange={(e) => setEditForm({ ...editForm, currentStock: parseInt(e.target.value) || 0 })}
                          />
                          {errors.currentStock && <p className="text-red-500 text-xs mt-1">{errors.currentStock}</p>}
                        </div>
                      ) : (
                        <span className="font-semibold text-slate-800">{fmtLiter(b.currentStock)}</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-right text-slate-500 font-medium">
                      {fmtLiter(b.maxCapacity - b.currentStock)}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2 justify-center">
                        <div className="flex-1 max-w-24 bg-slate-100 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-700 ${
                              pct >= 66 ? 'bg-cyan-500' : pct >= 33 ? 'bg-amber-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className={`text-xs font-bold w-10 text-right ${
                          pct >= 66 ? 'text-cyan-600' : pct >= 33 ? 'text-amber-600' : 'text-red-500'
                        }`}>
                          {pct}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={handleSave}
                              className="flex items-center gap-1 px-2.5 py-1.5 bg-primary-600 text-white rounded-lg text-xs font-medium hover:bg-primary-700"
                            >
                              <Save className="w-3.5 h-3.5" />
                              Simpan
                            </button>
                            <button
                              onClick={() => setEditId(null)}
                              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => openEdit(b.id)}
                            className="flex items-center gap-1 px-2.5 py-1.5 text-primary-600 hover:bg-primary-50 rounded-lg text-xs font-medium border border-primary-200"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            Edit
                          </button>
                        )}
                      </div>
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
