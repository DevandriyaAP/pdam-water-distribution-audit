import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  colorClass?: string;
  bgClass?: string;
  trend?: { label: string; up: boolean };
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  colorClass = 'text-primary-600',
  bgClass = 'bg-primary-50',
  trend,
}: StatCardProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex gap-4 items-start hover:shadow-md transition-shadow duration-200">
      <div className={`w-11 h-11 rounded-xl ${bgClass} flex items-center justify-center flex-shrink-0`}>
        <Icon className={`w-5 h-5 ${colorClass}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-slate-500 text-xs font-medium mb-0.5 truncate">{title}</p>
        <p className="text-2xl font-bold text-slate-800 leading-tight">{value}</p>
        {subtitle && <p className="text-slate-400 text-xs mt-0.5 truncate">{subtitle}</p>}
        {trend && (
          <span
            className={`inline-flex items-center gap-1 text-xs font-medium mt-1 ${
              trend.up ? 'text-emerald-600' : 'text-red-500'
            }`}
          >
            {trend.up ? '↑' : '↓'} {trend.label}
          </span>
        )}
      </div>
    </div>
  );
}
