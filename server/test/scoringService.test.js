import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreBusiness, decideRecommendation } from '../src/services/scoringService.js';

test('default sample payload yields tier B, score 66', () => {
  const r = scoreBusiness({
    monthlyRevenue: 120000, monthlyExpenses: 95000,
    yearsInBusiness: 3, chargebacks: 12, latePayments: 5,
  });
  assert.equal(r.creditScore, 66);
  assert.equal(r.creditTier, 'B');
  assert.equal(r.cashFlowRisk, 'low');
  assert.equal(r.chargebackRisk, 'medium');
});

test('clean established business scores 100 (tier A)', () => {
  const r = scoreBusiness({
    monthlyRevenue: 200000, monthlyExpenses: 120000,
    yearsInBusiness: 5, chargebacks: 0, latePayments: 0,
  });
  assert.equal(r.creditScore, 100);
  assert.equal(r.creditTier, 'A');
  assert.equal(r.cashFlowRisk, 'low');
  assert.equal(r.chargebackRisk, 'low');
});

test('distressed business clamps to 0 (tier D)', () => {
  const r = scoreBusiness({
    monthlyRevenue: 50000, monthlyExpenses: 80000,
    yearsInBusiness: 0, chargebacks: 25, latePayments: 15,
  });
  assert.equal(r.creditScore, 0);
  assert.equal(r.creditTier, 'D');
  assert.equal(r.cashFlowRisk, 'high');
  assert.equal(r.chargebackRisk, 'high');
});

test('margin thresholds: >20% no deduction, 10-20% -8, <10% -20, <0 -35', () => {
  const base = { yearsInBusiness: 5, chargebacks: 0, latePayments: 0 };
  assert.equal(scoreBusiness({ ...base, monthlyRevenue: 100000, monthlyExpenses: 75000 }).creditScore, 100); // 25%
  assert.equal(scoreBusiness({ ...base, monthlyRevenue: 100000, monthlyExpenses: 85000 }).creditScore, 92);  // 15% → -8
  assert.equal(scoreBusiness({ ...base, monthlyRevenue: 100000, monthlyExpenses: 95000 }).creditScore, 80);  // 5% → -20
  assert.equal(scoreBusiness({ ...base, monthlyRevenue: 100000, monthlyExpenses: 110000 }).creditScore, 65); // neg → -35
});

test('tenure thresholds: <1y -20, <3y -8', () => {
  const base = { monthlyRevenue: 100000, monthlyExpenses: 70000, chargebacks: 0, latePayments: 0 };
  assert.equal(scoreBusiness({ ...base, yearsInBusiness: 0.5 }).creditScore, 80);
  assert.equal(scoreBusiness({ ...base, yearsInBusiness: 2 }).creditScore, 92);
  assert.equal(scoreBusiness({ ...base, yearsInBusiness: 3 }).creditScore, 100);
});

test('chargeback deduction caps at -30', () => {
  const base = { monthlyRevenue: 100000, monthlyExpenses: 70000, yearsInBusiness: 5, latePayments: 0 };
  assert.equal(scoreBusiness({ ...base, chargebacks: 10 }).creditScore, 80); // -20
  assert.equal(scoreBusiness({ ...base, chargebacks: 15 }).creditScore, 70); // -30 (cap)
  assert.equal(scoreBusiness({ ...base, chargebacks: 50 }).creditScore, 70); // still cap
});

test('late payment deduction caps at -20', () => {
  const base = { monthlyRevenue: 100000, monthlyExpenses: 70000, yearsInBusiness: 5, chargebacks: 0 };
  assert.equal(scoreBusiness({ ...base, latePayments: 10 }).creditScore, 80); // -20 (cap)
  assert.equal(scoreBusiness({ ...base, latePayments: 50 }).creditScore, 80); // still cap
});

test('decideRecommendation maps tier → outcome', () => {
  assert.equal(decideRecommendation('A', 'low'), 'approve');
  assert.equal(decideRecommendation('B', 'low'), 'approve');
  assert.equal(decideRecommendation('C', 'low'), 'review');
  assert.equal(decideRecommendation('D', 'low'), 'deny');
});

test('fraud=high downgrades approve to review, but not deny', () => {
  assert.equal(decideRecommendation('A', 'high'), 'review');
  assert.equal(decideRecommendation('B', 'high'), 'review');
  assert.equal(decideRecommendation('C', 'high'), 'review');
  assert.equal(decideRecommendation('D', 'high'), 'deny');
});

test('fraud=medium does NOT downgrade', () => {
  assert.equal(decideRecommendation('A', 'medium'), 'approve');
  assert.equal(decideRecommendation('B', 'medium'), 'approve');
});

test('deductions array is populated with labels', () => {
  const r = scoreBusiness({
    monthlyRevenue: 100000, monthlyExpenses: 95000,
    yearsInBusiness: 3, chargebacks: 12, latePayments: 5,
  });
  const reasons = r.signals.deductions.map(d => d.reason);
  assert.ok(reasons.includes('low_margin'));
  assert.ok(reasons.includes('chargebacks'));
  assert.ok(reasons.includes('late_payments'));
  for (const d of r.signals.deductions) {
    assert.ok(typeof d.label === 'string' && d.label.length > 0);
    assert.ok(d.points < 0);
  }
});

test('zero revenue treated as negative-margin (max penalty path)', () => {
  const r = scoreBusiness({
    monthlyRevenue: 0, monthlyExpenses: 10000,
    yearsInBusiness: 5, chargebacks: 0, latePayments: 0,
  });
  assert.equal(r.signals.margin, -1);
  assert.equal(r.cashFlowRisk, 'high');
  assert.equal(r.creditScore, 65); // 100 - 35
});
