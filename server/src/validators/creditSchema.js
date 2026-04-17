export class ValidationError extends Error {
  constructor(issues) {
    super('Validation failed');
    this.name = 'ValidationError';
    this.status = 400;
    this.issues = issues;
  }
}

const TXN_TYPES = new Set(['sale', 'refund', 'chargeback']);

export function validateAnalyzeRequest(body) {
  const issues = [];
  if (!body || typeof body !== 'object') {
    throw new ValidationError([{ path: '', message: 'body must be an object' }]);
  }

  const bp = body.businessProfile;
  if (!bp || typeof bp !== 'object') {
    issues.push({ path: 'businessProfile', message: 'required' });
  } else {
    requireNumber(bp, 'monthlyRevenue', 'businessProfile.monthlyRevenue', issues, { min: 0 });
    requireNumber(bp, 'monthlyExpenses', 'businessProfile.monthlyExpenses', issues, { min: 0 });
    requireNumber(bp, 'yearsInBusiness', 'businessProfile.yearsInBusiness', issues, { min: 0, max: 200 });
    requireInt(bp, 'chargebacks', 'businessProfile.chargebacks', issues, { min: 0 });
    requireInt(bp, 'latePayments', 'businessProfile.latePayments', issues, { min: 0 });
  }

  const txns = body.transactions;
  if (!Array.isArray(txns)) {
    issues.push({ path: 'transactions', message: 'must be an array' });
  } else if (txns.length > 10000) {
    issues.push({ path: 'transactions', message: 'max 10000 entries' });
  } else {
    txns.forEach((t, i) => {
      if (!t || typeof t !== 'object') {
        issues.push({ path: `transactions[${i}]`, message: 'must be object' });
        return;
      }
      requireNumber(t, 'amount', `transactions[${i}].amount`, issues, { min: 0 });
      if (typeof t.type !== 'string' || !TXN_TYPES.has(t.type)) {
        issues.push({ path: `transactions[${i}].type`, message: `must be one of: ${[...TXN_TYPES].join(', ')}` });
      }
    });
  }

  if (issues.length) throw new ValidationError(issues);

  return {
    businessProfile: {
      monthlyRevenue: bp.monthlyRevenue,
      monthlyExpenses: bp.monthlyExpenses,
      yearsInBusiness: bp.yearsInBusiness,
      chargebacks: bp.chargebacks,
      latePayments: bp.latePayments,
    },
    transactions: txns.map(t => ({ amount: t.amount, type: t.type })),
  };
}

function requireNumber(obj, key, path, issues, { min, max } = {}) {
  const v = obj[key];
  if (typeof v !== 'number' || !Number.isFinite(v)) {
    issues.push({ path, message: 'must be a finite number' });
    return;
  }
  if (min != null && v < min) issues.push({ path, message: `must be >= ${min}` });
  if (max != null && v > max) issues.push({ path, message: `must be <= ${max}` });
}

function requireInt(obj, key, path, issues, opts = {}) {
  const v = obj[key];
  if (!Number.isInteger(v)) {
    issues.push({ path, message: 'must be an integer' });
    return;
  }
  requireNumber(obj, key, path, issues, opts);
}
