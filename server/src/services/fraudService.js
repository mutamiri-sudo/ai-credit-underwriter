const LARGE_TXN_THRESHOLD = 15000;

export function scanTransactions(transactions) {
  const total = transactions.length;

  const chargebacks = transactions.filter(t => t.type === 'chargeback');
  const refunds     = transactions.filter(t => t.type === 'refund');
  const sales       = transactions.filter(t => t.type === 'sale');
  const largeTxns   = transactions.filter(t => t.amount > LARGE_TXN_THRESHOLD);

  const salesAmount      = sum(sales);
  const refundAmount     = sum(refunds);
  const chargebackAmount = sum(chargebacks);

  const chargebackRate   = total > 0 ? chargebacks.length / total : 0;
  const refundToSaleRatio = salesAmount > 0 ? refundAmount / salesAmount : 0;
  const largeTxnRate     = total > 0 ? largeTxns.length / total : 0;

  const patterns = [];
  if (chargebackRate >= 0.15 || chargebacks.length >= 3) patterns.push('chargeback_frequency_spike');
  if (largeTxns.length >= 1)                              patterns.push('large_transactions');
  if (refundToSaleRatio > 0.20)                           patterns.push('refund_abuse');

  const severe =
    chargebackRate >= 0.20 ||
    refundToSaleRatio > 0.30 ||
    largeTxns.length >= 3;

  const fraudRisk = severe ? 'high' : patterns.length >= 1 ? 'medium' : 'low';

  return {
    fraudRisk,
    patterns,
    signals: {
      transactionCount: total,
      chargebackCount: chargebacks.length,
      refundCount: refunds.length,
      saleCount: sales.length,
      largeTxnCount: largeTxns.length,
      chargebackRate: round(chargebackRate),
      refundToSaleRatio: round(refundToSaleRatio),
      largeTxnRate: round(largeTxnRate),
      salesAmount,
      refundAmount,
      chargebackAmount,
    },
  };
}

function sum(list) { return list.reduce((s, t) => s + t.amount, 0); }
function round(n)  { return Number(n.toFixed(3)); }
