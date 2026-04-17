import React from 'react';
import { CoinIcon, CardIcon, TrendUpIcon, TrendDownIcon } from './Icons.jsx';

function fmt(n) {
  return Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function FinancialSummary({ business, compact = false }) {
  const revenue = Number(business.monthlyRevenue) || 0;
  const expenses = Number(business.monthlyExpenses) || 0;
  const net = revenue - expenses;
  const margin = revenue > 0 ? (net / revenue) * 100 : 0;

  const netTone = compact
    ? net >= 0 ? 'text-emerald-300' : 'text-red-300'
    : net >= 0 ? 'text-emerald-700' : 'text-red-700';
  const marginTone = compact
    ? margin >= 20 ? 'text-emerald-300' : margin >= 10 ? 'text-amber-300' : 'text-red-300'
    : margin >= 20 ? 'text-emerald-700' : margin >= 10 ? 'text-amber-700' : 'text-red-700';

  const stats = [
    { icon: <CoinIcon className="h-3.5 w-3.5" />, label: 'Monthly revenue',  value: `$${fmt(revenue)}`,  tone: 'primary' },
    { icon: <CardIcon className="h-3.5 w-3.5" />, label: 'Monthly expenses', value: `$${fmt(expenses)}`, tone: 'primary' },
    {
      icon: net >= 0 ? <TrendUpIcon className="h-3.5 w-3.5" /> : <TrendDownIcon className="h-3.5 w-3.5" />,
      label: 'Net cash flow',
      value: `${net >= 0 ? '+' : '−'}$${fmt(Math.abs(net))}`,
      tone: netTone,
    },
    {
      icon: margin >= 10 ? <TrendUpIcon className="h-3.5 w-3.5" /> : <TrendDownIcon className="h-3.5 w-3.5" />,
      label: 'Margin',
      value: `${margin.toFixed(1)}%`,
      tone: marginTone,
    },
  ];

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
        {stats.map((s, i) => (
          <div key={i} className="flex items-baseline gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400">
              {s.icon}
              {s.label}
            </span>
            <span className={`font-semibold tabular-nums ${s.tone === 'primary' ? 'text-white' : s.tone}`}>{s.value}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {stats.map((s, i) => (
        <div key={i} className="rounded-lg bg-white ring-1 ring-slate-200 p-4">
          <div className="flex items-center gap-1.5 text-slate-500">
            {s.icon}
            <div className="text-[10px] uppercase tracking-wider font-medium">{s.label}</div>
          </div>
          <div className={`mt-1.5 text-xl font-semibold tracking-tight tabular-nums ${s.tone === 'primary' ? 'text-slate-900' : s.tone}`}>
            {s.value}
          </div>
        </div>
      ))}
    </div>
  );
}
