export const SCORING_VERSION = '0.2.0';

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export function scoreBusiness(profile) {
  const { monthlyRevenue, monthlyExpenses, yearsInBusiness, chargebacks, latePayments } = profile;

  const netCashFlow = monthlyRevenue - monthlyExpenses;
  const margin = monthlyRevenue > 0 ? netCashFlow / monthlyRevenue : -1;

  const deductions = [];
  let score = 100;

  if (margin < 0)         { score -= 35; deductions.push({ reason: 'negative_margin', label: 'Negative profit margin',        points: -35 }); }
  else if (margin < 0.10) { score -= 20; deductions.push({ reason: 'low_margin',       label: 'Low profit margin (<10%)',      points: -20 }); }
  else if (margin < 0.20) { score -= 8;  deductions.push({ reason: 'moderate_margin',  label: 'Moderate profit margin (<20%)', points: -8  }); }

  if (yearsInBusiness < 1)      { score -= 20; deductions.push({ reason: 'under_one_year', label: 'New business (<1 year)', points: -20 }); }
  else if (yearsInBusiness < 3) { score -= 8;  deductions.push({ reason: 'early_stage',    label: 'Early stage (<3 years)',  points: -8  }); }

  const chargebackPenalty = Math.min(chargebacks * 2, 30);
  if (chargebackPenalty > 0) {
    score -= chargebackPenalty;
    deductions.push({ reason: 'chargebacks', label: `Chargebacks (${chargebacks})`, points: -chargebackPenalty });
  }

  const latePenalty = Math.min(latePayments * 2, 20);
  if (latePenalty > 0) {
    score -= latePenalty;
    deductions.push({ reason: 'late_payments', label: `Late payments (${latePayments})`, points: -latePenalty });
  }

  const creditScore = clamp(Math.round(score), 0, 100);
  const creditTier = tierFor(creditScore);

  const cashFlowRisk =
    margin > 0.20 ? 'low'
    : margin >= 0.10 ? 'medium'
    : 'high';

  const chargebackRisk =
    chargebacks >= 15 ? 'high'
    : chargebacks >= 5 ? 'medium'
    : 'low';

  return {
    creditScore,
    creditTier,
    cashFlowRisk,
    chargebackRisk,
    signals: {
      margin: Number(margin.toFixed(3)),
      netCashFlow,
      deductions,
    },
  };
}

export function decideRecommendation(creditTier, fraudRisk) {
  const base =
    creditTier === 'A' || creditTier === 'B' ? 'approve'
    : creditTier === 'C' ? 'review'
    : 'deny';

  if (fraudRisk === 'high' && base === 'approve') return 'review';
  return base;
}

function tierFor(score) {
  if (score >= 80) return 'A';
  if (score >= 60) return 'B';
  if (score >= 40) return 'C';
  return 'D';
}
