import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Search, AlertCircle, X, Save, CheckCircle } from 'lucide-react';
import { useSimStore } from '../store/simStore';
import { generateId, fmtLiter, getStatusBadge } from '../utils/helpers';
import type { Region } from '../types';
import toast from 'react-hot-toast';

const emptyForm = (): Omit<Region, 'id' | 'backlog'> => ({
  name: '',
  queueOrder: 1,
  dailyNeed: 0,
  arrivalTime: '07:00',
});

export default function WilayahPage() {
  const { regions, addRegion, updateRegion, deleteRegion } = useSimStore();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filtered = regions.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );

  function openAdd() {
    setEditId(null);
    const nextOrder = Math.max(0, ...regions.map((r) => r.queueOrder)) + 1;
    setForm({ ...emptyForm(), queueOrder: nextOrder });
    setErrors({});
    setShowModal(true);
  }

  function openEdit(r: Region) {
    setEditId(r.id);
    setForm({ name: r.name, queueOrder: r.queueOrder, dailyNeed: r.dailyNeed, arrivalTime: r.arrivalTime });
    setErrors({});
    setShowModal(true);
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Nama wilayah wajib diisi.';
    if (form.queueOrder < 1) e.queueOrder = 'Urutan antrean minimal 1.';
    if (form.dailyNeed <= 0) e.dailyNeed = 'Kebutuhan harian harus lebih dari 0 liter.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    if (editId) {
      updateRegion(editId, form);
      toast.success('Data wilayah berhasil diperbarui.');
    } else {
      addRegion({ ...form, id: generateId(), backlog: 0 });
      toast.success('Wilayah baru berhasil ditambahkan.');
    }
    setShowModal(false);
  }

  function handleDelete(id: string) {
    deleteRegion(id);
    setDeleteConfirm(null);
    toast.success('Wilayah berhasil dihapus.');
  }

  return (
    <div className="p-5 space-y-5">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-300"
            placeholder="Cari wilayah..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-semibold hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Tambah Wilayah
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Urutan</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Nama Wilayah</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Kebutuhan Harian</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Tunggakan</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Total</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wide">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p>Tidak ada data wilayah.</p>
                  </td>
                </tr>
              ) : (
                filtered
                  .sort((a, b) => a.queueOrder - b.queueOrder)
                  .map((r) => {
                    const { label, cls } = getStatusBadge(r.backlog > 0 ? 'tidak_terpenuhi' : 'berhasil');
                    return (
                      <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <span className="w-7 h-7 rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex items-center justify-center">
                            {r.queueOrder}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-800">{r.name}</p>
                          <p className="text-xs text-slate-400">Lapor: {r.arrivalTime}</p>
                        </td>
                        <td className="px-4 py-3 text-right font-medium text-slate-700">
                          {fmtLiter(r.dailyNeed)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className={`font-semibold ${r.backlog > 0 ? 'text-red-500' : 'text-slate-400'}`}>
                            {fmtLiter(r.backlog)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-slate-800">
                          {fmtLiter(r.dailyNeed + r.backlog)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${cls}`}>
                            {r.backlog > 0 ? 'Ada Tunggakan' : 'Aman'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => openEdit(r)}
                              className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(r.id)}
                              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
              )}
            </tbody>
          </table>
        </div>
        {filtered.length > 0 && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex flex-wrap gap-4 text-xs text-slate-500">
            <span>{filtered.length} wilayah</span>
            <span>Total kebutuhan: {fmtLiter(regions.reduce((s, r) => s + r.dailyNeed, 0))}</span>
            <span>Total tunggakan: {fmtLiter(regions.reduce((s, r) => s + r.backlog, 0))}</span>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-800">
                {editId ? 'Edit Wilayah' : 'Tambah Wilayah Baru'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Nama Wilayah</label>
                <input
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 ${errors.name ? 'border-red-400' : 'border-slate-200'}`}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="cth. Wilayah 5"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
              {/* Queue order */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Urutan Antrean</label>
                <input
                  type="number"
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 ${errors.queueOrder ? 'border-red-400' : 'border-slate-200'}`}
                  value={form.queueOrder}
                  min={1}
                  onChange={(e) => setForm({ ...form, queueOrder: parseInt(e.target.value) || 1 })}
                />
                {errors.queueOrder && <p className="text-red-500 text-xs mt-1">{errors.queueOrder}</p>}
              </div>
              {/* Daily need */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Kebutuhan Harian (liter)</label>
                <input
                  type="number"
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 ${errors.dailyNeed ? 'border-red-400' : 'border-slate-200'}`}
                  value={form.dailyNeed || ''}
                  min={1}
                  onChange={(e) => setForm({ ...form, dailyNeed: parseInt(e.target.value) || 0 })}
                  placeholder="cth. 2000"
                />
                {errors.dailyNeed && <p className="text-red-500 text-xs mt-1">{errors.dailyNeed}</p>}
              </div>
              {/* Arrival time */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Waktu Laporan Masuk</label>
                <input
                  type="time"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                  value={form.arrivalTime}
                  onChange={(e) => setForm({ ...form, arrivalTime: e.target.value })}
                />
              </div>
            </div>
            <div className="flex gap-3 px-6 pb-5">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-semibold hover:bg-primary-700"
              >
                <Save className="w-4 h-4" />
                {editId ? 'Simpan Perubahan' : 'Tambah Wilayah'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-slide-in">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <p className="font-bold text-slate-800">Hapus Wilayah?</p>
                <p className="text-sm text-slate-500">Tindakan ini tidak dapat dibatalkan.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 px-4 py-2.5 bg-red-500 text-white rounded-lg text-sm font-semibold hover:bg-red-600"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
