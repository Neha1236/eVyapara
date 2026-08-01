import { describe, it, expect } from "vitest";
import { evaluateVendorScore } from "../index";
import { VendorAssessmentData } from "@/types";

describe("Deterministic Scoring & Zone Engine", () => {
  const perfectAssessment: VendorAssessmentData = {
    security: {
      has_soc2_type2: true,
      has_iso27001: true,
      encrypts_data_at_rest: true,
      encrypts_data_in_transit: true,
      handles_pii_or_phi: true,
      mfa_enforced: true,
      recent_breaches_past_24m: false,
    },
    compliance: {
      gdpr_ccpa_compliant: true,
      third_party_audit_frequency_months: 6,
      disaster_recovery_plan_tested: true,
      background_checks_performed: true,
    },
    financial: {
      annual_revenue_usd: 15000000,
      profitable_past_12m: true,
      duns_number_provided: true,
      financial_litigation_pending: false,
    },
    operational: {
      sla_uptime_guarantee_percent: 99.95,
      incident_response_time_hours: 1,
      single_point_of_failure: false,
    },
  };

  it("should evaluate a high-performing vendor into Zone 4 with low risk", () => {
    const result = evaluateVendorScore({
      assessment: perfectAssessment,
      annual_spend: 50000,
    });

    expect(result.overall_score).toBeGreaterThanOrEqual(85);
    expect(result.zone).toBe("zone_4");
    expect(result.risk_level).toBe("low");
    expect(result.critical_overrides.length).toBe(0);
    expect(result.calculated_fee).toBe(1200); // Zone 4 base fee $1200 * 1.0 spend multiplier
  });

  it("should trigger Critical Override and force Zone 1 if vendor handles PII without SOC2/ISO", () => {
    const piiUncertifiedAssessment: VendorAssessmentData = {
      ...perfectAssessment,
      security: {
        ...perfectAssessment.security,
        has_soc2_type2: false,
        has_iso27001: false,
        handles_pii_or_phi: true,
      },
    };

    const result = evaluateVendorScore({
      assessment: piiUncertifiedAssessment,
      annual_spend: 200000,
    });

    expect(result.zone).toBe("zone_1");
    expect(result.risk_level).toBe("critical");
    expect(result.critical_overrides.length).toBeGreaterThan(0);
    expect(result.critical_overrides[0]).toContain("handles PII/PHI without verified SOC2");
    expect(result.calculated_fee).toBe(18750); // Zone 1 base $15000 * 1.25 spend multiplier
  });

  it("should evaluate risk monitoring fees dynamically according to spend tiers", () => {
    const lowScoreAssessment: VendorAssessmentData = {
      security: {
        has_soc2_type2: false,
        has_iso27001: false,
        encrypts_data_at_rest: false,
        encrypts_data_in_transit: false,
        handles_pii_or_phi: false,
        mfa_enforced: false,
        recent_breaches_past_24m: true,
      },
      compliance: {
        gdpr_ccpa_compliant: false,
        third_party_audit_frequency_months: 36,
        disaster_recovery_plan_tested: false,
        background_checks_performed: false,
      },
      financial: {
        annual_revenue_usd: 100000,
        profitable_past_12m: false,
        duns_number_provided: false,
        financial_litigation_pending: true,
      },
      operational: {
        sla_uptime_guarantee_percent: 90.0,
        incident_response_time_hours: 48,
        single_point_of_failure: true,
      },
    };

    const result = evaluateVendorScore({
      assessment: lowScoreAssessment,
      annual_spend: 1500000, // > $1M spend
    });

    expect(result.overall_score).toBeLessThan(50);
    expect(result.zone).toBe("zone_1");
    expect(result.calculated_fee).toBe(24000); // $15000 * 1.6
  });
});
