import Anthropic from '@anthropic-ai/sdk';
import { logger } from '../utils/logger.js';

const MODEL = process.env.LLM_MODEL || 'claude-sonnet-4-6';

let client = null;
function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  if (!client) client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return client;
}

export async function generateReasoning({ businessProfile, transactions, scoring, fraud }) {
  const c = getClient();
  if (!c) {
    logger.warn('llm.fallback', { reason: 'missing_api_key' });
    return {
      credit: fallbackCredit(businessProfile, scoring),
      fraud:  fallbackFraud(fraud),
      source: 'deterministic',
      model: null,
    };
  }

  const system =
    'You are a senior underwriter at a fintech lending platform serving retail suppliers. ' +
    'Produce two short memos grounded strictly in the provided signals. ' +
    'Tone: precise, neutral, decision-ready. Do not invent facts. No bullet points. ' +
    'Return STRICT JSON with two string fields: "credit" and "fraud".';

  const user = JSON.stringify({
    businessProfile,
    transactionSummary: summarize(transactions),
    scoring: {
      creditScore: scoring.creditScore,
      tier: scoring.creditTier,
      cashFlowRisk: scoring.cashFlowRisk,
      chargebackRisk: scoring.chargebackRisk,
      recommendation: scoring.recommendation,
      deductions: scoring.signals.deductions,
      margin: scoring.signals.margin,
      netCashFlow: scoring.signals.netCashFlow,
    },
    fraud: { risk: fraud.fraudRisk, patterns: fraud.patterns, signals: fraud.signals },
    sections: {
      credit: '2-3 sentences on creditworthiness, cash flow, and recommendation.',
      fraud:  '2-3 sentences on fraud indicators and their implications.',
    },
  });

  try {
    const resp = await c.messages.create({
      model: MODEL,
      max_tokens: 600,
      system,
      messages: [{ role: 'user', content: user }],
    });
    const text = resp.content.filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
    const parsed = safeJson(text);
    if (parsed && typeof parsed.credit === 'string' && typeof parsed.fraud === 'string') {
      return {
        credit: parsed.credit.trim(),
        fraud: parsed.fraud.trim(),
        source: 'llm',
        model: MODEL,
      };
    }
    logger.warn('llm.parse_failed', { sample: text.slice(0, 200) });
    return {
      credit: fallbackCredit(businessProfile, scoring),
      fraud:  fallbackFraud(fraud),
      source: 'deterministic',
      model: null,
    };
  } catch (err) {
    logger.error('llm.error', { message: err.message });
    return {
      credit: fallbackCredit(businessProfile, scoring),
      fraud:  fallbackFraud(fraud),
      source: 'deterministic',
      model: null,
    };
  }
}

function summarize(txns) {
  const acc = { total: txns.length, byType: {} };
  for (const t of txns) {
    const k = t.type;
    acc.byType[k] = acc.byType[k] || { count: 0, amount: 0 };
    acc.byType[k].count += 1;
    acc.byType[k].amount += t.amount;
  }
  return acc;
}

function safeJson(raw) {
  try {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start === -1 || end === -1) return null;
    return JSON.parse(raw.slice(start, end + 1));
  } catch { return null; }
}

function fallbackCredit(profile, scoring) {
  const { monthlyRevenue, monthlyExpenses, yearsInBusiness, chargebacks, latePayments } = profile;
  const net = monthlyRevenue - monthlyExpenses;
  return (
    `Applicant reports $${monthlyRevenue.toLocaleString()} monthly revenue against $${monthlyExpenses.toLocaleString()} in expenses ` +
    `(net $${net.toLocaleString()}), with ${yearsInBusiness} year(s) of operating history, ${chargebacks} chargebacks, and ${latePayments} late payments. ` +
    `Composite score ${scoring.creditScore} places the account in tier ${scoring.creditTier}; cash flow risk ${scoring.cashFlowRisk}, chargeback risk ${scoring.chargebackRisk}. ` +
    `Recommendation: ${scoring.recommendation.toUpperCase()}.`
  );
}

function fallbackFraud(fraud) {
  const { fraudRisk, patterns, signals } = fraud;
  const patternTxt = patterns.length ? patterns.join(', ') : 'no significant anomalies';
  return (
    `Transaction screening reviewed ${signals.transactionCount} event(s) across sales, refunds, and chargebacks. ` +
    `Detected patterns: ${patternTxt}. ` +
    `Chargeback rate ${(signals.chargebackRate * 100).toFixed(1)}%, refund-to-sale ratio ${(signals.refundToSaleRatio * 100).toFixed(1)}%, large-txn count ${signals.largeTxnCount}. ` +
    `Fraud risk classified as ${fraudRisk.toUpperCase()}.`
  );
}
