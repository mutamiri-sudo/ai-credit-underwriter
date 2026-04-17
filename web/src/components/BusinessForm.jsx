import React from 'react';

const FIELDS = [
  { key: 'monthlyRevenue',  label: 'Monthly revenue ($)' },
  { key: 'monthlyExpenses', label: 'Monthly expenses ($)' },
  { key: 'yearsInBusiness', label: 'Years in business' },
  { key: 'chargebacks',     label: 'Chargebacks (90d)' },
  { key: 'latePayments',    label: 'Late payments (90d)' },
];

export function BusinessForm({ value, onChange }) {
  function update(key, raw) {
    onChange({ ...value, [key]: raw === '' ? 0 : Number(raw) });
  }

  return (
    <div className="rounded-lg bg-white ring-1 ring-slate-200 p-5">
      <h2 className="text-sm font-semibold tracking-tight text-slate-900">Business profile</h2>
      <p className="text-xs text-slate-500">Financials and payment history.</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {FIELDS.map(f => (
          <label key={f.key}>
            <span className="block text-xs font-medium text-slate-700">{f.label}</span>
            <input
              type="number"
              min="0"
              value={value[f.key]}
              onChange={e => update(f.key, e.target.value)}
              className="mt-1 w-full rounded-md border-0 bg-slate-50 px-3 py-2 text-sm ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-slate-900"
            />
          </label>
        ))}
      </div>
    </div>
  );
}
