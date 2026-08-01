import { calculateCategoryScores, calculateWeightedCompositeScore, DEFAULT_WEIGHTS } from "./evaluator";
import { classifyZone, DEFAULT_THRESHOLDS } from "./zone-classifier";
import { calculateVendorFee, DEFAULT_FEE_CONFIG } from "./fee-calculator";
import { ScoringEngineInput, ScoringResult } from "./types";

/**
 * Unified Deterministic Scoring & Risk Zone Engine.
 * Pure TypeScript logic — 100% mathematical, 0% LLM guesswork.
 */
export function evaluateVendorScore(input: ScoringEngineInput): ScoringResult {
  const weights = input.weights ?? DEFAULT_WEIGHTS;
  const thresholds = input.thresholds ?? DEFAULT_THRESHOLDS;
  const fee_config = input.fee_config ?? DEFAULT_FEE_CONFIG;

  // 1. Calculate raw category scores (0-100)
  const category_scores = calculateCategoryScores(input.assessment);

  // 2. Compute weighted composite score
  const { composite, weighted } = calculateWeightedCompositeScore(category_scores, weights);

  // 3. Classify into Risk Zone (Zone 1 - Zone 4) & check critical overrides
  const zoneResult = classifyZone(composite, category_scores, input.assessment, thresholds);

  // 4. Calculate risk monitoring fee
  const feeResult = calculateVendorFee(zoneResult.zone, input.annual_spend, fee_config);

  return {
    overall_score: composite,
    category_scores,
    zone: zoneResult.zone,
    risk_level: zoneResult.risk_level,
    calculated_fee: feeResult.total_fee,
    critical_overrides: zoneResult.critical_overrides,
    breakdown: {
      weights,
      weighted_security: Math.round(weighted.security * 100) / 100,
      weighted_compliance: Math.round(weighted.compliance * 100) / 100,
      weighted_financial: Math.round(weighted.financial * 100) / 100,
      weighted_operational: Math.round(weighted.operational * 100) / 100,
      fee_breakdown: {
        base_fee: feeResult.base_fee,
        spend_multiplier: feeResult.spend_multiplier,
      },
      timestamp: new Date().toISOString(),
    },
  };
}

export * from "./types";
export * from "./evaluator";
export * from "./zone-classifier";
export * from "./fee-calculator";
