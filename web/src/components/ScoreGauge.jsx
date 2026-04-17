import React from 'react';

const TONE = {
  A: { stroke: '#10b981', text: 'text-emerald-600', shadow: '0 0 20px rgba(16,185,129,0.35)' },
  B: { stroke: '#00A0DF', text: 'text-[#00A0DF]', shadow: '0 0 20px rgba(0,160,223,0.40)' },
  C: { stroke: '#f59e0b', text: 'text-amber-600', shadow: '0 0 20px rgba(245,158,11,0.35)' },
  D: { stroke: '#dc2626', text: 'text-red-600', shadow: '0 0 20px rgba(220,38,38,0.35)' },
};

function tierFor(score) {
  if (score >= 80) return 'A';
  if (score >= 60) return 'B';
  if (score >= 40) return 'C';
  return 'D';
}

export function ScoreGauge({ score, tier }) {
  const pct = Math.max(0, Math.min(100, score ?? 0));
  const resolvedTier = tier || tierFor(pct);
  const tone = TONE[resolvedTier] || TONE.D;

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;
  const gradId = `score-grad-${resolvedTier}`;

  return (
    <div className="relative w-48 h-48 flex-shrink-0" style={{ filter: `drop-shadow(${tone.shadow})` }}>
      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={tone.stroke} stopOpacity="1" />
            <stop offset="100%" stopColor={tone.stroke} stopOpacity="0.7" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <circle
          cx="60" cy="60" r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[10px] uppercase tracking-[0.15em] text-slate-400 font-medium">Credit score</span>
        <span className={`mt-0.5 text-6xl font-bold leading-none tabular ${tone.text}`}>{pct}</span>
        <span className="mt-1 text-[10px] text-slate-400 font-medium">out of 100</span>
      </div>
    </div>
  );
}
