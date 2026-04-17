import React, { useState } from 'react';
import { BusinessForm } from './components/BusinessForm.jsx';
import { TransactionsInput } from './components/TransactionsInput.jsx';
import { ResultsDashboard } from './components/ResultsDashboard.jsx';
import { FinancialSummary } from './components/FinancialSummary.jsx';
import { LogoIcon } from './components/Icons.jsx';
import { analyze } from './api/client.js';

const DEFAULT_BUSINESS = {
  monthlyRevenue: 120000,
  monthlyExpenses: 95000,
  yearsInBusiness: 3,
  chargebacks: 12,
  latePayments: 5,
};

const DEFAULT_TXNS_JSON = JSON.stringify(
  [
    { amount: 5000, type: 'sale' },
    { amount: 12000, type: 'refund' },
    { amount: 20000, type: 'chargeback' },
  ],
  null,
  2,
);

export default function App() {
  const [business, setBusiness] = useState(DEFAULT_BUSINESS);
  const [txnText, setTxnText] = useState(DEFAULT_TXNS_JSON);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setResult(null);

    let transactions;
    try {
      transactions = JSON.parse(txnText);
      if (!Array.isArray(transactions)) throw new Error('must be a JSON array');
    } catch (err) {
      setError(`Transactions JSON invalid: ${err.message}`);
      return;
    }

    setLoading(true);
    try {
      const data = await analyze({ businessProfile: business, transactions });
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-full">
      <header className="relative bg-gradient-to-r from-[#0B3554] via-[#082944] to-[#0B3554] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-[0.08] pointer-events-none" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.8) 1px, transparent 0)',
          backgroundSize: '20px 20px',
        }} />
        <div className="mx-auto max-w-6xl px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-white/10 ring-1 ring-white/15 flex items-center justify-center text-emerald-400">
              <LogoIcon className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight">Retail Credit &amp; Fraud Risk Monitor</h1>
              <p className="text-xs text-slate-300">Underwriting Console — B2B Commercial Credit</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-inset ring-emerald-500/30">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live
            </span>
          </div>
        </div>
        <div className="h-0.5 brand-accent-line" />
        <div className="border-t border-white/15 bg-[#082944]/70">
          <div className="mx-auto max-w-6xl px-6 py-3">
            <FinancialSummary business={business} compact />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
            <fieldset disabled={loading} className="space-y-6 disabled:opacity-60">
              <BusinessForm value={business} onChange={setBusiness} />
              <TransactionsInput value={txnText} onChange={setTxnText} />
            </fieldset>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-md bg-[#A35017] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#8A4312] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#A35017] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading && (
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
                    <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                  </svg>
                )}
                {loading ? 'Analyzing…' : 'Run Risk Analysis'}
              </button>
            </div>
            {error && (
              <div role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700 ring-1 ring-inset ring-red-200">
                {error}
              </div>
            )}
          </form>

          <section aria-live="polite" className="lg:col-span-3">
            <ResultsDashboard
              result={result}
              loading={loading}
              input={result ? { businessProfile: business, transactionsRaw: txnText } : null}
            />
          </section>
        </div>
      </main>
    </div>
  );
}
