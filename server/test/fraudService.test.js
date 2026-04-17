import test from 'node:test';
import assert from 'node:assert/strict';
import { scanTransactions } from '../src/services/fraudService.js';

test('empty transaction list → low risk', () => {
  const r = scanTransactions([]);
  assert.equal(r.fraudRisk, 'low');
  assert.deepEqual(r.patterns, []);
  assert.equal(r.signals.transactionCount, 0);
});

test('clean sales → low risk', () => {
  const r = scanTransactions([
    { amount: 500,  type: 'sale' },
    { amount: 800,  type: 'sale' },
    { amount: 1200, type: 'sale' },
  ]);
  assert.equal(r.fraudRisk, 'low');
  assert.deepEqual(r.patterns, []);
});

test('single large transaction (>$15k) triggers large_transactions pattern', () => {
  const r = scanTransactions([
    { amount: 5000,  type: 'sale' },
    { amount: 20000, type: 'sale' },
  ]);
  assert.ok(r.patterns.includes('large_transactions'));
  assert.equal(r.fraudRisk, 'medium');
});

test('3+ large transactions → severe (high risk)', () => {
  const r = scanTransactions([
    { amount: 20000, type: 'sale' },
    { amount: 25000, type: 'sale' },
    { amount: 18000, type: 'sale' },
  ]);
  assert.equal(r.fraudRisk, 'high');
});

test('3+ chargebacks triggers frequency spike pattern', () => {
  const r = scanTransactions([
    { amount: 100, type: 'chargeback' },
    { amount: 200, type: 'chargeback' },
    { amount: 300, type: 'chargeback' },
    { amount: 500, type: 'sale' },
  ]);
  assert.ok(r.patterns.includes('chargeback_frequency_spike'));
});

test('chargeback rate >= 20% → severe (high risk)', () => {
  const r = scanTransactions([
    { amount: 100, type: 'sale' },
    { amount: 200, type: 'sale' },
    { amount: 300, type: 'chargeback' },
    { amount: 400, type: 'chargeback' },
  ]);
  assert.equal(r.fraudRisk, 'high');
  assert.ok(r.patterns.includes('chargeback_frequency_spike'));
});

test('refund > 20% of sales → refund_abuse pattern', () => {
  const r = scanTransactions([
    { amount: 1000, type: 'sale' },
    { amount: 300,  type: 'refund' },
  ]);
  assert.ok(r.patterns.includes('refund_abuse'));
});

test('refund > 30% of sales → severe (high risk)', () => {
  const r = scanTransactions([
    { amount: 1000, type: 'sale' },
    { amount: 500,  type: 'refund' },
  ]);
  assert.equal(r.fraudRisk, 'high');
});

test('default sample payload produces all three patterns and high risk', () => {
  const r = scanTransactions([
    { amount: 5000,  type: 'sale' },
    { amount: 12000, type: 'refund' },
    { amount: 20000, type: 'chargeback' },
  ]);
  assert.equal(r.fraudRisk, 'high');
  assert.ok(r.patterns.includes('chargeback_frequency_spike'));
  assert.ok(r.patterns.includes('large_transactions'));
  assert.ok(r.patterns.includes('refund_abuse'));
});

test('signals report correct counts and amounts', () => {
  const r = scanTransactions([
    { amount: 5000,  type: 'sale' },
    { amount: 12000, type: 'refund' },
    { amount: 20000, type: 'chargeback' },
  ]);
  assert.equal(r.signals.transactionCount, 3);
  assert.equal(r.signals.saleCount, 1);
  assert.equal(r.signals.refundCount, 1);
  assert.equal(r.signals.chargebackCount, 1);
  assert.equal(r.signals.salesAmount, 5000);
  assert.equal(r.signals.refundAmount, 12000);
  assert.equal(r.signals.chargebackAmount, 20000);
  assert.equal(r.signals.largeTxnCount, 1);
});
