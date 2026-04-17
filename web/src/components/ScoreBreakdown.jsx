import React from 'react';

export function ScoreBreakdown({ deductions, creditScore }) {
  const total = deductions.reduce((s, d) => s + Math.abs(d.points), 0);
  const maxMagnitude = deductions.reduce((m, d) => Math.max(m, Math.abs(d.points)), 1);

  return (
    <div className="rounded-lg bg-white ring-1 ring-slate-200 p-5 shadow-sm">
      <div className="flex items-baseline justify-between mb-4">
        <h3 className="text-sm font-semibold tracking-tight text-slate-900">Score breakdown</h3>
        <div className="text-xs text-slate-500">
          Base <span className="font-semibold text-slate-700 tabular">100</span>
          <span className="mx-1.5 text-slate-400">→</span>
          Final <span className="font-bold text-[#00A0DF] tabular">{creditScore}</span>
        </div>
      </div>

      {/* Waterfall strip */}
      <div className="relative h-8 w-full bg-slate-50 rounded-md ring-1 ring-inset ring-slate-200 overflow-hidden mb-5">
        <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-slate-200 to-slate-100" style={{ width: '100%' }} />
        <div className="absolute inset-y-0 bg-gradient-to-r from-red-100 to-red-50" style={{ left: `${creditScore}%`, right: 0 }} />
        <div className="absolute inset-y-0 bg-[#00A0DF]" style={{ width: `${creditScore}%` }} />
        <div className="absolute inset-0 flex items-center justify-between px-2 text-[10px] font-semibold">
          <span className="text-white drop-shadow-sm tabular">{creditScore}</span>
          <span className="text-red-700 tabular">−{total}</span>
        </div>
      </div>

      {deductions.length === 0 ? (
        <div className="rounded-md bg-emerald-50 ring-1 ring-inset ring-emerald-200 p-3 text-xs text-emerald-700">
          Perfect score — no deductions applied.
        </div>
      ) : (
        <div className="space-y-3">
          {deductions.map(d => {
            const magnitude = Math.abs(d.points);
            const pct = (magnitude / maxMagnitude) * 100;
            return (
              <div key={d.reason}>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-700 font-medium">{d.label}</span>
                  <span className="font-bold text-red-600 tabular">{d.points}</span>
                </div>
                <div className="mt-1.5 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-red-500 to-red-300 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
          <div className="pt-3 mt-3 border-t border-slate-100 flex justify-between text-xs">
            <span className="text-slate-500 font-medium">Total deductions</span>
            <span className="font-bold text-red-600 tabular">−{total}</span>
          </div>
        </div>
      )}
    </div>
  );
}
