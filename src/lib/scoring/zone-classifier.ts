import { RiskLevel, RiskZone, VendorAssessmentData } from "@/types";
import { CategoryScores, ZoneThresholds } from "./types";

export const DEFAULT_THRESHOLDS: ZoneThresholds = {
  zone_1_max: 49.99,
  zone_2_max: 69.99,
  zone_3_max: 84.99,
};

export interface ZoneClassificationResult {
  zone: RiskZone;
  risk_level: RiskLevel;
  critical_overrides: string[];
}

/**
 * Classifies vendor into Zone 1, Zone 2, Zone 3, or Zone 4 using deterministic rule logic.
 */
export function classifyZone(
  compositeScore: number,
  categoryScores: CategoryScores,
  assessment: VendorAssessmentData,
  thresholds: ZoneThresholds = DEFAULT_THRESHOLDS
): ZoneClassificationResult {
  const critical_overrides: string[] = [];

  // Check critical override rules
  if (assessment.security.handles_pii_or_phi && !assessment.security.has_soc2_type2 && !assessment.security.has_iso27001) {
    critical_overrides.push("Vendor handles PII/PHI without verified SOC2 Type II or ISO27001 certification.");
  }

  if (assessment.security.handles_pii_or_phi && !assessment.security.encrypts_data_at_rest) {
    critical_overrides.push("Vendor handles PII/PHI without data-at-rest encryption.");
  }

  if (assessment.security.recent_breaches_past_24m && categoryScores.security < 60) {
    critical_overrides.push("Recent security breach combined with low security posture score.");
  }

  // Force Zone 1 if critical override triggered
  if (critical_overrides.length > 0) {
    return {
      zone: "zone_1",
      risk_level: "critical",
      critical_overrides,
    };
  }

  // Standard threshold evaluation
  if (compositeScore <= thresholds.zone_1_max) {
    return {
      zone: "zone_1",
      risk_level: "critical",
      critical_overrides: [],
    };
  }

  if (compositeScore <= thresholds.zone_2_max) {
    return {
      zone: "zone_2",
      risk_level: "high",
      critical_overrides: [],
    };
  }

  if (compositeScore <= thresholds.zone_3_max) {
    return {
      zone: "zone_3",
      risk_level: "medium",
      critical_overrides: [],
    };
  }

  return {
    zone: "zone_4",
    risk_level: "low",
    critical_overrides: [],
  };
}
