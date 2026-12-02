import React from 'react';
import {
  LayoutDashboard,
  MapPin,
  Database,
  Play,
  History,
  BarChart3,
  Settings,
  Droplets,
  X,
  ChevronRight,
} from 'lucide-react';
import { useSimStore } from '../store/simStore';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'wilayah', label: 'Data Wilayah', icon: MapPin },
  { id: 'blok', label: 'Blok Persediaan', icon: Database },
  { id: 'simulasi', label: 'Simulasi Distribusi', icon: Play },
  { id: 'riwayat', label: 'Riwayat Simulasi', icon: History },
  { id: 'analisis', label: 'Analisis', icon: BarChart3 },
  { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { activeMenu, setActiveMenu, currentDay, history } = useSimStore();

  const handleNav = (id: string) => {
    setActiveMenu(id);
    onClose();
  };

  const lastResult = history[history.length - 1];

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-slate-900 flex flex-col z-30
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:flex
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-700/60">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
            <Droplets className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="min-w-0">
            <p className="text-white font-bold text-sm leading-tight truncate">PDAM Simulator</p>
            <p className="text-slate-400 text-xs leading-tight truncate">Round Robin & Worst-Fit</p>
          </div>
          <button
            className="ml-auto lg:hidden text-slate-400 hover:text-white"
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status pill */}
        <div className="mx-4 mt-4 px-3 py-2 rounded-lg bg-slate-800/70 border border-slate-700/50">
          <p className="text-slate-400 text-xs mb-0.5">Status Simulasi</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse-slow" />
            <span className="text-slate-200 text-sm font-medium">Hari {currentDay - 1 > 0 ? currentDay - 1 : '-'} selesai</span>
          </div>
          {lastResult && (
            <p className="text-slate-500 text-xs mt-1">
              Tersalurkan: {lastResult.totalDistributed.toLocaleString('id-ID')} L
            </p>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {menuItems.map(({ id, label, icon: Icon }) => {
            const isActive = activeMenu === id;
            return (
              <button
                key={id}
                onClick={() => handleNav(id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left
                  transition-all duration-150 group
                  ${isActive
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-transparent'}
                `}
              >
                <Icon className={`w-4.5 h-4.5 flex-shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                <span className="text-sm font-medium truncate flex-1">{label}</span>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-700/60">
          <p className="text-slate-500 text-xs leading-relaxed">
            Simulasi akademik OS<br />
            UIN Maliki Malang
          </p>
        </div>
      </aside>
    </>
  );
}
