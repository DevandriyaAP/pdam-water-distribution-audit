import React from 'react';
import { Menu, Bell, Droplets } from 'lucide-react';
import { useSimStore } from '../store/simStore';

const PAGE_TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  wilayah: 'Data Wilayah',
  blok: 'Blok Persediaan',
  simulasi: 'Simulasi Distribusi',
  riwayat: 'Riwayat Simulasi',
  analisis: 'Analisis',
  pengaturan: 'Pengaturan',
};

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const { activeMenu, currentDay, isRunning, history } = useSimStore();
  const title = PAGE_TITLES[activeMenu] ?? activeMenu;
  const totalBacklog = history.reduce((s, h) => {
    // Only count the last result's backlog
    return s;
  }, 0);
  const lastResult = history[history.length - 1];

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center px-5 gap-4 flex-shrink-0 sticky top-0 z-10">
      <button
        className="lg:hidden text-slate-500 hover:text-slate-800 transition-colors"
        onClick={onMenuClick}
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="flex-1 min-w-0">
        <h1 className="text-lg font-semibold text-slate-800 truncate">{title}</h1>
        <p className="text-xs text-slate-400 hidden sm:block">
          PDAM Water Distribution Simulator · Simulasi Hari ke-{currentDay}
        </p>
      </div>

      {/* Status chips */}
      <div className="hidden md:flex items-center gap-2">
        {isRunning && (
          <span className="flex items-center gap-1.5 px-2.5 py-1 bg-cyan-50 text-cyan-700 text-xs font-medium rounded-full border border-cyan-200">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
            Simulasi Berjalan
          </span>
        )}
        {lastResult && lastResult.totalBacklog > 0 && (
          <span className="flex items-center gap-1.5 px-2.5 py-1 bg-red-50 text-red-700 text-xs font-medium rounded-full border border-red-200">
            <Bell className="w-3 h-3" />
            Tunggakan {lastResult.totalBacklog.toLocaleString('id-ID')} L
          </span>
        )}
        {lastResult && lastResult.totalBacklog === 0 && (
          <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full border border-emerald-200">
            <Droplets className="w-3 h-3" />
            Semua Terpenuhi
          </span>
        )}
      </div>

      {/* Day badge */}
      <div className="flex-shrink-0 w-9 h-9 rounded-full bg-primary-600 text-white flex items-center justify-center text-sm font-bold">
        H{currentDay}
      </div>
    </header>
  );
}
