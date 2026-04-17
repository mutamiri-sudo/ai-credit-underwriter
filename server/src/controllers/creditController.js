import { validateAnalyzeRequest, ValidationError } from '../validators/creditSchema.js';
import { scoreBusiness, decideRecommendation, SCORING_VERSION } from '../services/scoringService.js';
import { scanTransactions } from '../services/fraudService.js';
import { generateReasoning } from '../services/llmService.js';
import { logger } from '../utils/logger.js';

export async function analyze(req, res, next) {
  try {
    const input = validateAnalyzeRequest(req.body);
    const { businessProfile, transactions } = input;

    const scoring = scoreBusiness(businessProfile);
    const fraud = scanTransactions(transactions);
    const recommendation = decideRecommendation(scoring.creditTier, fraud.fraudRisk);
    const decision = { ...scoring, recommendation };

    const reasoning = await generateReasoning({ businessProfile, transactions, scoring: decision, fraud });

    const response = {
      creditScore: scoring.creditScore,
      creditTier: scoring.creditTier,
      fraudRisk: fraud.fraudRisk,
      cashFlowRisk: scoring.cashFlowRisk,
      chargebackRisk: scoring.chargebackRisk,
      recommendation,
      reasoning: { credit: reasoning.credit, fraud: reasoning.fraud },
      signals: { ...scoring.signals, fraud: fraud.signals },
      meta: {
        analyzedAt: new Date().toISOString(),
        scoringVersion: SCORING_VERSION,
        reasoningSource: reasoning.source,
        model: reasoning.model,
      },
    };

    logger.info('analyze.complete', {
      id: req.id,
      creditScore: response.creditScore,
      tier: response.creditTier,
      recommendation: response.recommendation,
      fraudRisk: response.fraudRisk,
    });

    res.json(response);
  } catch (err) {
    if (err instanceof ValidationError) {
      return res.status(400).json({ error: 'ValidationError', issues: err.issues, requestId: req.id });
    }
    next(err);
  }
}
