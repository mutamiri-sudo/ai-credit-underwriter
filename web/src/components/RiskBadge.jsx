import React from 'react';
import { ShieldIcon, TrendUpIcon, TrendDownIcon, CardIcon } from './Icons.jsx';

const TONE = {
  low:    { stripe: 'bg-emerald-500', wash: 'bg-emerald-50', iconBg: 'bg-emerald-100', iconFg: 'text-emerald-600', text: 'text-emerald-700' },
  medium: { stripe: 'bg-amber-500',   wash: 'bg-amber-50',   iconBg: 'bg-amber-100',   iconFg: 'text-amber-600',   text: 'text-amber-800'   },
  high:   { stripe: 'bg-red-600',     wash: 'bg-red-50',     iconBg: 'bg-red-100',     iconFg: 'text-red-600',     text: 'text-red-700'     },
};

const ICONS = {
  fraud:      ShieldIcon,
  cashflow:   TrendUpIcon,
  cashflowLo: TrendDownIcon,
  chargeback: CardIcon,
};

export function RiskBadge({ label, level, kind = 'fraud' }) {
  const tone = TONE[level] || { stripe: 'bg-slate-300', wash: 'bg-slate-50', iconBg: 'bg-slate-100', iconFg: 'text-slate-500', text: 'text-slate-700' };
  const Icon = kind === 'cashflow' && level === 'high' ? ICONS.cashflowLo : (ICONS[kind] || ShieldIcon);

  return (
    <div className="relative rounded-lg bg-white ring-1 ring-slate-200 p-4 shadow-sm overflow-hidden">
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${tone.stripe}`} />
      <div className="flex items-center gap-3 pl-1">
        <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${tone.iconBg}`}>
          <Icon className={`h-5 w-5 ${tone.iconFg}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">{label}</div>
          <div className={`text-lg font-bold tracking-tight ${tone.text}`}>
            {level?.toUpperCase() || '—'}
          </div>
        </div>
      </div>
    </div>
  );
}
