import React from 'react';

const SEGMENTS = [
  { key: 'sales',       label: 'Sales',       bg: 'bg-emerald-500', dot: 'bg-emerald-500' },
  { key: 'refunds',     label: 'Refunds',     bg: 'bg-amber-500',   dot: 'bg-amber-500'   },
  { key: 'chargebacks', label: 'Chargebacks', bg: 'bg-red-500',     dot: 'bg-red-500'     },
];

function fmt(n) {
  return Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function TransactionMixChart({ fraudSignals }) {
  const amounts = {
    sales:       fraudSignals?.salesAmount || 0,
    refunds:     fraudSignals?.refundAmount || 0,
    chargebacks: fraudSignals?.chargebackAmount || 0,
  };
  const counts = {
    sales:       fraudSignals?.saleCount || 0,
    refunds:     fraudSignals?.refundCount || 0,
    chargebacks: fraudSignals?.chargebackCount || 0,
  };
  const total = amounts.sales + amounts.refunds + amounts.chargebacks;

  return (
    <div className="rounded-lg bg-white ring-1 ring-slate-200 p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-semibold tracking-tight">Transaction mix</h3>
        <div className="text-xs text-slate-500">{fraudSignals?.transactionCount || 0} events · ${fmt(total)} total volume</div>
      </div>

      {total === 0 ? (
        <div className="mt-4 text-xs text-slate-500">No transaction volume to display.</div>
      ) : (
        <>
          <div className="mt-4 flex h-3 w-full rounded-full overflow-hidden ring-1 ring-inset ring-slate-200">
            {SEGMENTS.map(s => {
              const pct = (amounts[s.key] / total) * 100;
              if (pct === 0) return null;
              return <div key={s.key} className={`${s.bg} transition-all`} style={{ width: `${pct}%` }} title={`${s.label}: $${fmt(amounts[s.key])}`} />;
            })}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            {SEGMENTS.map(s => {
              const pct = total > 0 ? (amounts[s.key] / total) * 100 : 0;
              return (
                <div key={s.key}>
                  <div className="flex items-center gap-1.5">
                    <span className={`inline-block h-2 w-2 rounded-full ${s.dot}`} />
                    <span className="text-[10px] uppercase tracking-wider text-slate-500">{s.label}</span>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">${fmt(amounts[s.key])}</div>
                  <div className="text-[11px] text-slate-500">{counts[s.key]} events · {pct.toFixed(1)}%</div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
