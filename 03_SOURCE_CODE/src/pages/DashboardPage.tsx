import React from 'react';
import {
  Droplets,
  Database,
  Users,
  CheckCircle,
  AlertTriangle,
  Activity,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import StatCard from '../components/StatCard';
import WaterTank from '../components/WaterTank';
import { useSimStore } from '../store/simStore';
import { fmtLiter, fmtNumber } from '../utils/helpers';

const COLORS = ['#06b6d4', '#3b82f6', '#8b5cf6', '#f59e0b'];

export default function DashboardPage() {
  const { blocks, regions, history } = useSimStore();

  const totalStock = blocks.reduce((s, b) => s + b.currentStock, 0);
  const totalCap = blocks.reduce((s, b) => s + b.maxCapacity, 0);
  const totalNeed = regions.reduce((s, r) => s + r.dailyNeed, 0);
  const totalBacklog = regions.reduce((s, r) => s + r.backlog, 0);

  const lastResult = history[history.length - 1];
  const periodNeed = lastResult ? lastResult.totalNeed : totalNeed;
  const periodBacklogBefore = lastResult
    ? lastResult.regionResults.reduce((s, r) => s + r.backlogBefore, 0)
    : totalBacklog;
  const totalDistributed = lastResult?.totalDistributed ?? 0;
  const servedCount = lastResult
    ? lastResult.regionResults.filter((r) => r.distributed > 0).length
    : 0;

  // Chart data - daily history
  const historyChartData = history.map((h) => ({
    name: `Hari ${h.day}`,
    kebutuhan: h.totalNeed,
    tersalurkan: h.totalDistributed,
    tunggakan: h.totalBacklog,
  }));

  // Block comparison data
  const blockChartData = blocks.map((b) => ({
    name: b.name,
    persediaan: b.currentStock,
    kapasitas: b.maxCapacity,
  }));

  // Pie chart - backlog per region
  const backlogPieData = regions
    .filter((r) => r.backlog > 0)
    .map((r, i) => ({ name: r.name, value: r.backlog, color: COLORS[i % COLORS.length] }));

  const maxBacklogRegion = regions.reduce(
    (max, r) => (r.backlog > (max?.backlog ?? -1) ? r : max),
    null as typeof regions[0] | null
  );

  return (
    <div className="p-5 space-y-6">
      {/* Info banner */}
      <div className="bg-gradient-to-r from-primary-700 to-cyan-600 rounded-xl p-5 text-white flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1">
          <h2 className="text-xl font-bold mb-1">PDAM Water Distribution Simulator</h2>
          <p className="text-primary-100 text-sm">
            Simulasi Pembagian Air Bersih Berbasis <strong>Round Robin</strong> &amp; <strong>Worst-Fit</strong>
            {' '}— Tugas OS, Teknik Informatika, UIN Maliki Malang
          </p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-primary-200 text-xs">Total Kapasitas Sistem</p>
          <p className="text-3xl font-black">{fmtLiter(totalCap)}</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Persediaan"
          value={fmtLiter(totalStock)}
          subtitle="saat ini"
          icon={Droplets}
          colorClass="text-cyan-600"
          bgClass="bg-cyan-50"
        />
        <StatCard
          title="Total Kapasitas"
          value={fmtLiter(totalCap)}
          subtitle="maksimum"
          icon={Database}
          colorClass="text-primary-600"
          bgClass="bg-primary-50"
        />
        <StatCard
          title={lastResult ? 'Kebutuhan Periode' : 'Total Kebutuhan'}
          value={fmtLiter(periodNeed)}
          subtitle={
            lastResult
              ? `Hari ${lastResult.day} (${fmtLiter(periodBacklogBefore)} tunggakan)`
              : 'kondisi awal'
          }
          icon={Activity}
          colorClass="text-violet-600"
          bgClass="bg-violet-50"
        />
        <StatCard
          title="Air Tersalurkan"
          value={fmtLiter(totalDistributed)}
          subtitle="periode terakhir"
          icon={CheckCircle}
          colorClass="text-emerald-600"
          bgClass="bg-emerald-50"
        />
        <StatCard
          title="Total Tunggakan"
          value={fmtLiter(totalBacklog)}
          subtitle="belum terpenuhi"
          icon={AlertTriangle}
          colorClass="text-red-500"
          bgClass="bg-red-50"
        />
        <StatCard
          title="Wilayah Dilayani"
          value={`${servedCount}/${regions.length}`}
          subtitle="periode terakhir"
          icon={Users}
          colorClass="text-amber-600"
          bgClass="bg-amber-50"
        />
      </div>

      {/* Tanks row */}
      <div>
        <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wider mb-3">
          Status Blok Persediaan
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {blocks.map((b) => (
            <WaterTank key={b.id} block={b} size="lg" />
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Block stock bar chart */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <h4 className="text-sm font-semibold text-slate-700 mb-4">Persediaan vs Kapasitas Blok</h4>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={blockChartData} barCategoryGap="35%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
              <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip
                formatter={(v: any, name: any) => [
                  fmtLiter(v),
                  name === 'kapasitas' ? 'Kapasitas' : 'Persediaan',
                ]}
              />
              <Legend formatter={(v) => (v === 'kapasitas' ? 'Kapasitas Maks' : 'Persediaan Saat Ini')} />
              <Bar dataKey="kapasitas" fill="#e2e8f0" radius={[4, 4, 0, 0]} name="kapasitas" />
              <Bar dataKey="persediaan" fill="#06b6d4" radius={[4, 4, 0, 0]} name="persediaan" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* History trend */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <h4 className="text-sm font-semibold text-slate-700 mb-4">Tren Distribusi Harian</h4>
          {historyChartData.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-slate-400 text-sm">
              Belum ada data simulasi. Jalankan simulasi terlebih dahulu.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={historyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip formatter={(v: any) => fmtLiter(v)} />
                <Legend />
                <Line type="monotone" dataKey="kebutuhan" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} name="Kebutuhan" />
                <Line type="monotone" dataKey="tersalurkan" stroke="#06b6d4" strokeWidth={2} dot={{ r: 4 }} name="Tersalurkan" />
                <Line type="monotone" dataKey="tunggakan" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} name="Tunggakan" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Summary + backlog pie */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Summary panel */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <h4 className="text-sm font-semibold text-slate-700 mb-4">Ringkasan Status</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <span className="text-sm text-slate-600">Ketersediaan Air</span>
              <span className={`text-sm font-semibold ${totalStock > 0 ? 'text-cyan-600' : 'text-red-500'}`}>
                {totalStock > 0 ? `${fmtLiter(totalStock)} tersedia` : 'Habis'}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <span className="text-sm text-slate-600">Wilayah Tunggakan Terbesar</span>
              <span className="text-sm font-semibold text-slate-700">
                {maxBacklogRegion ? `${maxBacklogRegion.name} (${fmtLiter(maxBacklogRegion.backlog)})` : '–'}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <span className="text-sm text-slate-600">Kebutuhan Belum Terpenuhi</span>
              <span className={`text-sm font-semibold ${totalBacklog > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                {fmtLiter(totalBacklog)}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <span className="text-sm text-slate-600">Periode Simulasi Terakhir</span>
              <span className="text-sm font-semibold text-slate-700">
                {lastResult ? `Hari ${lastResult.day}` : 'Belum dijalankan'}
              </span>
            </div>
          </div>
        </div>

        {/* Backlog pie chart */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <h4 className="text-sm font-semibold text-slate-700 mb-4">Distribusi Tunggakan per Wilayah</h4>
          {backlogPieData.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-slate-400 text-sm">
              Tidak ada tunggakan saat ini.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={backlogPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${Math.round((percent ?? 0) * 100)}%`}
                  labelLine={false}
                >
                  {backlogPieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: any) => fmtLiter(v)} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
