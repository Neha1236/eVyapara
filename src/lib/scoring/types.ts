import { RiskZone, RiskLevel, VendorAssessmentData } from "@/types";

export interface ScoringWeights {
  security: number;    // e.g., 0.40
  compliance: number;  // e.g., 0.30
  financial: number;   // e.g., 0.15
  operational: number; // e.g., 0.15
}

export interface ZoneThresholds {
  zone_1_max: number; // < 50 => Zone 1
  zone_2_max: number; // 50-69 => Zone 2
  zone_3_max: number; // 70-84 => Zone 3
  // >= 85 => Zone 4
}

export interface FeeStructureConfig {
  base_fee_zone_1: number; // e.g. $15,000
  base_fee_zone_2: number; // e.g. $8,000
  base_fee_zone_3: number; // e.g. $3,500
  base_fee_zone_4: number; // e.g. $1,000
  spend_tier_multipliers: {
    under_100k: number;
    under_1m: number;
    over_1m: number;
  };
}

export interface ScoringEngineInput {
  assessment: VendorAssessmentData;
  annual_spend: number;
  weights?: ScoringWeights;
  thresholds?: ZoneThresholds;
  fee_config?: FeeStructureConfig;
}

export interface CategoryScores {
  security: number;
  compliance: number;
  financial: number;
  operational: number;
}

export interface ScoringResult {
  overall_score: number;
  category_scores: CategoryScores;
  zone: RiskZone;
  risk_level: RiskLevel;
  calculated_fee: number;
  critical_overrides: string[];
  breakdown: {
    weights: ScoringWeights;
    weighted_security: number;
    weighted_compliance: number;
    weighted_financial: number;
    weighted_operational: number;
    fee_breakdown: {
      base_fee: number;
      spend_multiplier: number;
    };
    timestamp: string;
  };
}
