import React from 'react';
import { fmtLiter } from '../utils/helpers';
import type { WaterBlock } from '../types';

interface WaterTankProps {
  block: WaterBlock;
  highlighted?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function WaterTank({ block, highlighted = false, size = 'md' }: WaterTankProps) {
  const pct = block.maxCapacity > 0 ? (block.currentStock / block.maxCapacity) * 100 : 0;
  const clampedPct = Math.min(100, Math.max(0, pct));

  const tankHeight = size === 'lg' ? 160 : size === 'md' ? 120 : 90;

  let fillColor = '#06b6d4'; // cyan
  let fillClass = 'from-cyan-400 to-cyan-600';
  let statusText = 'Aman';
  let statusCls = 'text-cyan-600 bg-cyan-50';

  if (clampedPct < 33) {
    fillColor = '#ef4444';
    fillClass = 'from-red-400 to-red-600';
    statusText = 'Kritis';
    statusCls = 'text-red-600 bg-red-50';
  } else if (clampedPct < 66) {
    fillColor = '#f59e0b';
    fillClass = 'from-amber-400 to-amber-600';
    statusText = 'Sedang';
    statusCls = 'text-amber-600 bg-amber-50';
  }

  return (
    <div
      className={`
        rounded-xl border bg-white p-4 flex flex-col items-center gap-3
        transition-all duration-300
        ${highlighted ? 'border-cyan-400 shadow-lg shadow-cyan-100 ring-2 ring-cyan-300/50' : 'border-slate-200 shadow-sm'}
      `}
    >
      {/* Block label */}
      <div className="flex items-center justify-between w-full">
        <span className="font-bold text-slate-700 text-sm">{block.name}</span>
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusCls}`}>{statusText}</span>
      </div>

      {/* Tank visual */}
      <div
        className="relative w-16 rounded-lg border-2 border-slate-300 bg-slate-100 overflow-hidden flex-shrink-0"
        style={{ height: tankHeight }}
      >
        {/* Water fill */}
        <div
          className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t ${fillClass} water-tank-fill transition-all duration-1000 ease-in-out`}
          style={{ height: `${clampedPct}%` }}
        >
          {/* Wave effect */}
          <div
            className="absolute top-0 left-0 right-0 h-2 opacity-40"
            style={{
              background: `repeating-linear-gradient(90deg, transparent, transparent 10px, rgba(255,255,255,0.5) 10px, rgba(255,255,255,0.5) 20px)`,
              animation: 'wave 2s linear infinite',
            }}
          />
        </div>
        {/* Percentage label */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold text-slate-600 drop-shadow-sm">
            {Math.round(clampedPct)}%
          </span>
        </div>
        {/* Tick marks */}
        {[25, 50, 75].map((tick) => (
          <div
            key={tick}
            className="absolute left-0 right-0 border-t border-slate-300/50"
            style={{ bottom: `${tick}%` }}
          />
        ))}
      </div>

      {/* Stats */}
      <div className="w-full space-y-1.5 text-xs">
        <div className="flex justify-between items-center">
          <span className="text-slate-500">Persediaan</span>
          <span className="font-semibold text-slate-700">{fmtLiter(block.currentStock)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-500">Kapasitas</span>
          <span className="font-medium text-slate-500">{fmtLiter(block.maxCapacity)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-500">Sisa Kapasitas</span>
          <span className="font-medium text-slate-400">{fmtLiter(block.maxCapacity - block.currentStock)}</span>
        </div>
        {/* Progress bar */}
        <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2">
          <div
            className={`h-1.5 rounded-full bg-gradient-to-r ${fillClass} transition-all duration-700`}
            style={{ width: `${clampedPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
