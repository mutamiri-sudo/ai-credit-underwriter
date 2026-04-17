import React from 'react';

export function TransactionsInput({ value, onChange }) {
  return (
    <div className="rounded-lg bg-white ring-1 ring-slate-200 p-5">
      <h2 className="text-sm font-semibold tracking-tight text-slate-900">Transactions (JSON)</h2>
      <p className="text-xs text-slate-500">
        Array of <code className="text-[11px]">{'{ amount, type }'}</code>. Types: <code className="text-[11px]">sale</code>, <code className="text-[11px]">refund</code>, <code className="text-[11px]">chargeback</code>.
      </p>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={10}
        spellCheck={false}
        className="mt-3 w-full rounded-md bg-slate-50 px-3 py-2 font-mono text-xs ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-slate-900"
      />
    </div>
  );
}
