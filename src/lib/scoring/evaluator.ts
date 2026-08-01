import { CategoryScores, ScoringEngineInput, ScoringWeights } from "./types";

export const DEFAULT_WEIGHTS: ScoringWeights = {
  security: 0.40,
  compliance: 0.30,
  financial: 0.15,
  operational: 0.15,
};

/**
 * Calculates deterministic Category Scores (0-100) from structured assessment responses.
 */
export function calculateCategoryScores(input: ScoringEngineInput["assessment"]): CategoryScores {
  // 1. Security Score
  let security = 0;
  if (input.security.has_soc2_type2) security += 30;
  if (input.security.has_iso27001) security += 25;
  if (input.security.encrypts_data_at_rest) security += 15;
  if (input.security.encrypts_data_in_transit) security += 15;
  if (input.security.mfa_enforced) security += 15;
  if (input.security.recent_breaches_past_24m) security -= 35;
  if (input.security.raw_security_score !== undefined) {
    security = input.security.raw_security_score;
  }
  security = Math.min(100, Math.max(0, security));

  // 2. Compliance Score
  let compliance = 0;
  if (input.compliance.gdpr_ccpa_compliant) compliance += 35;
  if (input.compliance.disaster_recovery_plan_tested) compliance += 30;
  if (input.compliance.background_checks_performed) compliance += 25;
  if (input.compliance.third_party_audit_frequency_months <= 12) compliance += 10;
  if (input.compliance.raw_compliance_score !== undefined) {
    compliance = input.compliance.raw_compliance_score;
  }
  compliance = Math.min(100, Math.max(0, compliance));

  // 3. Financial Score
  let financial = 10;
  if (input.financial.profitable_past_12m) financial += 40;
  if (input.financial.duns_number_provided) financial += 20;
  if (input.financial.annual_revenue_usd >= 10000000) {
    financial += 30;
  } else if (input.financial.annual_revenue_usd >= 1000000) {
    financial += 20;
  } else if (input.financial.annual_revenue_usd >= 250000) {
    financial += 10;
  }
  if (input.financial.financial_litigation_pending) financial -= 30;
  if (input.financial.raw_financial_score !== undefined) {
    financial = input.financial.raw_financial_score;
  }
  financial = Math.min(100, Math.max(0, financial));

  // 4. Operational Score
  let operational = 0;
  if (input.operational.sla_uptime_guarantee_percent >= 99.9) {
    operational += 45;
  } else if (input.operational.sla_uptime_guarantee_percent >= 99.0) {
    operational += 30;
  } else if (input.operational.sla_uptime_guarantee_percent >= 95.0) {
    operational += 15;
  }

  if (input.operational.incident_response_time_hours <= 2) {
    operational += 35;
  } else if (input.operational.incident_response_time_hours <= 8) {
    operational += 20;
  } else if (input.operational.incident_response_time_hours <= 24) {
    operational += 10;
  }

  if (input.operational.single_point_of_failure) operational -= 25;
  if (input.operational.raw_operational_score !== undefined) {
    operational = input.operational.raw_operational_score;
  }
  operational = Math.min(100, Math.max(0, operational));

  return {
    security: Math.round(security * 100) / 100,
    compliance: Math.round(compliance * 100) / 100,
    financial: Math.round(financial * 100) / 100,
    operational: Math.round(operational * 100) / 100,
  };
}

/**
 * Calculates weighted composite score from category scores.
 */
export function calculateWeightedCompositeScore(
  scores: CategoryScores,
  weights: ScoringWeights = DEFAULT_WEIGHTS
): { composite: number; weighted: Record<keyof CategoryScores, number> } {
  const weighted = {
    security: scores.security * weights.security,
    compliance: scores.compliance * weights.compliance,
    financial: scores.financial * weights.financial,
    operational: scores.operational * weights.operational,
  };

  const composite =
    weighted.security +
    weighted.compliance +
    weighted.financial +
    weighted.operational;

  return {
    composite: Math.round(composite * 100) / 100,
    weighted,
  };
}
