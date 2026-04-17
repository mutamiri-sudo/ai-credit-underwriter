import React from 'react';
import { ScoreGauge } from './ScoreGauge.jsx';
import { RiskBadge } from './RiskBadge.jsx';
import { ScoreBreakdown } from './ScoreBreakdown.jsx';
import { TransactionMixChart } from './TransactionMixChart.jsx';
import { CheckIcon, AlertIcon, XIcon, BoltIcon } from './Icons.jsx';
import { downloadJson } from '../utils/download.js';

const REC = {
  approve: {
    label: 'APPROVE', Icon: CheckIcon,
    pillBg: 'bg-emerald-600',   pillRing: 'ring-emerald-500/30',
    accentBar: 'bg-emerald-500',
    wash: 'bg-gradient-to-br from-emerald-50 via-white to-white',
    ghost: 'text-emerald-100',
    blurb: 'Eligible for credit extension under standard terms.',
  },
  review: {
    label: 'REVIEW', Icon: AlertIcon,
    pillBg: 'bg-amber-500',     pillRing: 'ring-amber-500/30',
    accentBar: 'bg-amber-500',
    wash: 'bg-gradient-to-br from-amber-50 via-white to-white',
    ghost: 'text-amber-100',
    blurb: 'Requires analyst review before a credit decision.',
  },
  deny: {
    label: 'DENY', Icon: XIcon,
    pillBg: 'bg-red-600',       pillRing: 'ring-red-500/30',
    accentBar: 'bg-red-600',
    wash: 'bg-gradient-to-br from-red-50 via-white to-white',
    ghost: 'text-red-100',
    blurb: 'Does not meet minimum credit criteria at this time.',
  },
};

const TIER_TONE = {
  A: 'text-emerald-700 bg-emerald-50 ring-emerald-200',
  B: 'text-[#00A0DF] bg-sky-50 ring-sky-200',
  C: 'text-amber-700 bg-amber-50 ring-amber-200',
  D: 'text-red-700 bg-red-50 ring-red-200',
};

const SIGNAL_LABELS = {
  margin: 'Profit margin',
  netCashFlow: 'Net cash flow',
  transactionCount: 'Transaction count',
  chargebackCount: 'Chargeback count',
  refundCount: 'Refund count',
  saleCount: 'Sale count',
  largeTxnCount: 'Large transactions (>$15k)',
  chargebackRate: 'Chargeback rate',
  refundToSaleRatio: 'Refund-to-sale ratio',
  largeTxnRate: 'Large-transaction rate',
  salesAmount: 'Sales amount',
  refundAmount: 'Refund amount',
  chargebackAmount: 'Chargeback amount',
};

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
}

function decisionId(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const ymd = d.toISOString().slice(0, 10).replace(/-/g, '');
  const h = Math.abs([...iso].reduce((a, c) => a + c.charCodeAt(0), 0)).toString(16).slice(0, 4).toUpperCase();
  return `DEC-${ymd}-${h}`;
}

export function ResultsDashboard({ result, loading, input }) {
  if (loading) {
    return (
      <Panel>
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-2 border-slate-200 border-t-[#00A0DF] animate-spin" />
          <div className="text-sm font-medium text-slate-700">Running underwriting model…</div>
          <div className="text-xs text-slate-400">Scoring rules · Transaction scan · AI reasoning</div>
        </div>
      </Panel>
    );
  }
  if (!result) {
    return <Panel><EmptyState /></Panel>;
  }

  const rec = REC[result.recommendation] || REC.review;
  const RecIcon = rec.Icon;
  const isLLM = result.meta?.reasoningSource === 'llm';
  const attribution = isLLM ? `AI memo · ${result.meta?.model || 'claude'}` : 'Deterministic summary';
  const decId = decisionId(result.meta?.analyzedAt);

  return (
    <div className="space-y-4">
      {/* Decision hero */}
      <div
        role="region"
        aria-label={`Credit decision: ${rec.label}, score ${result.creditScore} out of 100, tier ${result.creditTier}`}
        className={`relative rounded-xl bg-white ring-1 ring-slate-200 shadow-lg shadow-slate-900/5 overflow-hidden`}
      >
        <div className={`absolute inset-y-0 left-0 w-1.5 ${rec.accentBar}`} />
        <div className={`absolute inset-0 ${rec.wash} opacity-60 pointer-events-none`} />
        <div className={`absolute right-4 top-2 text-[11rem] font-black leading-none ${rec.ghost} pointer-events-none select-none`}>
          {result.creditTier}
        </div>

        <div className="relative p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-slate-500 font-semibold">
              <span className={`h-1.5 w-1.5 rounded-full ${rec.accentBar}`} />
              Underwriting decision
            </span>
            <span className="text-[10px] font-mono text-slate-400 tabular">{decId}</span>
          </div>

          <div className="flex items-start gap-6 flex-wrap">
            <ScoreGauge score={result.creditScore} tier={result.creditTier} />
            <div className="flex-1 min-w-[240px]">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-lg font-bold text-white shadow-md ring-4 ${rec.pillBg} ${rec.pillRing}`}>
                  <RecIcon className="h-5 w-5" />
                  {rec.label}
                </span>
                <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-sm font-bold ring-1 ring-inset ${TIER_TONE[result.creditTier] || 'bg-slate-50 text-slate-700 ring-slate-200'}`}>
                  Tier {result.creditTier}
                </span>
              </div>

              <p className="mt-3 text-sm text-slate-600 leading-6">{rec.blurb}</p>

              <div className="mt-5 flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    const payload = { input: input ?? null, result, exportedAt: new Date().toISOString() };
                    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
                    downloadJson(payload, `underwriting-${result.creditTier}-${result.creditScore}-${ts}.json`);
                  }}
                  className="rounded-md bg-[#A35017] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#8A4312] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#A35017]"
                >
                  Export memo
                </button>
                <button type="button" className="rounded-md bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50">
                  Escalate
                </button>
                <button type="button" className="rounded-md bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50">
                  Note exception
                </button>
                <button type="button" className="rounded-md bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50">
                  Request financials
                </button>
              </div>
            </div>
          </div>

          {result.meta && (
            <div className="mt-6 pt-4 border-t border-slate-200/60 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-slate-400" />
                Analyzed <time dateTime={result.meta.analyzedAt} className="font-medium text-slate-600">{formatDate(result.meta.analyzedAt)}</time>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-slate-400" />
                Scoring <span className="font-medium text-slate-600">v{result.meta.scoringVersion}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-slate-400" />
                Reasoning <span className="font-medium text-slate-600">{isLLM ? result.meta.model : 'deterministic'}</span>
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <RiskBadge label="Fraud risk"      level={result.fraudRisk}      kind="fraud" />
        <RiskBadge label="Cash flow risk"  level={result.cashFlowRisk}   kind="cashflow" />
        <RiskBadge label="Chargeback risk" level={result.chargebackRisk} kind="chargeback" />
      </div>

      <TransactionMixChart fraudSignals={result.signals?.fraud} />

      <ScoreBreakdown deductions={result.signals?.deductions || []} creditScore={result.creditScore} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MemoCard title="Credit reasoning" body={result.reasoning?.credit} attribution={attribution} isLLM={isLLM} />
        <MemoCard title="Fraud reasoning"  body={result.reasoning?.fraud}  attribution={attribution} isLLM={isLLM} />
      </div>

      {result.signals && (
        <details className="rounded-lg bg-white ring-1 ring-slate-200 p-5 shadow-sm">
          <summary className="text-sm font-semibold tracking-tight cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00A0DF] rounded">
            Raw signals
          </summary>
          <SignalsTable signals={result.signals} />
        </details>
      )}
    </div>
  );
}

function MemoCard({ title, body, attribution, isLLM }) {
  return (
    <div className="relative rounded-lg bg-white ring-1 ring-slate-200 p-5 shadow-sm overflow-hidden">
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${isLLM ? 'bg-gradient-to-b from-[#00A0DF] to-[#003865]' : 'bg-slate-300'}`} />
      <div className="flex items-baseline justify-between gap-2 pl-1">
        <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
        <span className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-semibold ${isLLM ? 'text-[#00A0DF]' : 'text-slate-500'}`}>
          {isLLM && <BoltIcon className="h-3 w-3" />}
          {attribution}
        </span>
      </div>
      <p className="mt-2 pl-1 text-sm leading-6 text-slate-700 whitespace-pre-line">{body}</p>
    </div>
  );
}

function SignalsTable({ signals }) {
  const rows = [];
  for (const [k, v] of Object.entries(signals)) {
    if (k === 'fraud' || k === 'deductions') continue;
    rows.push([SIGNAL_LABELS[k] || humanize(k), formatValue(k, v)]);
  }
  if (signals.fraud) {
    for (const [k, v] of Object.entries(signals.fraud)) {
      if (k === 'patterns') continue;
      rows.push([SIGNAL_LABELS[k] || humanize(k), formatValue(k, v)]);
    }
    if (signals.fraud.patterns?.length) {
      rows.push(['Detected patterns', signals.fraud.patterns.map(humanize).join(', ')]);
    }
  }
  return (
    <div className="mt-3 divide-y divide-slate-100 text-xs">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between py-1.5">
          <span className="text-slate-500">{k}</span>
          <span className="font-medium text-slate-700 tabular">{v}</span>
        </div>
      ))}
    </div>
  );
}

function humanize(key) {
  if (!key || typeof key !== 'string') return String(key);
  return key
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^./, c => c.toUpperCase());
}

function formatValue(key, v) {
  if (typeof v === 'number') {
    if (/Rate|Ratio|margin/i.test(key)) return `${(v * 100).toFixed(1)}%`;
    if (/Amount|netCashFlow/i.test(key)) return `$${v.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
    return v.toLocaleString('en-US');
  }
  return String(v);
}

function Panel({ children }) {
  return <div className="rounded-xl bg-white ring-1 ring-slate-200 shadow-sm p-12 flex items-center justify-center">{children}</div>;
}

function EmptyState() {
  return (
    <div className="text-center">
      <div className="mx-auto h-14 w-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 text-xl">∅</div>
      <div className="mt-3 text-sm font-semibold text-slate-900">No analysis yet</div>
      <div className="mt-1 text-xs text-slate-500">Fill the form and run the model to see an underwriting decision.</div>
    </div>
  );
}
