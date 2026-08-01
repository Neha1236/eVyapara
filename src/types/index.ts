export type UserRole =
  | "admin"
  | "vendor_manager"
  | "analyst"
  | "auditor"
  | "viewer";

export type VendorStatus =
  | "onboarding"
  | "active"
  | "under_review"
  | "high_risk"
  | "offboarded";

export type VendorTier = "tier_1" | "tier_2" | "tier_3";

export type RiskZone = "zone_1" | "zone_2" | "zone_3" | "zone_4";

export type RiskLevel = "critical" | "high" | "medium" | "low";

export interface Organization {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface UserProfile {
  id: string;
  org_id: string;
  full_name: string;
  avatar_url?: string;
  role: UserRole;
  created_at: string;
}

export interface VendorCategory {
  id: string;
  org_id: string;
  name: string;
  description?: string;
}

export interface Vendor {
  id: string;
  org_id: string;
  category_id?: string;
  category_name?: string;
  name: string;
  legal_name?: string;
  website?: string;
  contact_email?: string;
  status: VendorStatus;
  tier: VendorTier;
  annual_spend: number;
  created_by?: string;
  created_at: string;
  updated_at: string;
  current_score?: VendorScore;
}

export interface VendorAssessmentData {
  security: {
    has_soc2_type2: boolean;
    has_iso27001: boolean;
    encrypts_data_at_rest: boolean;
    encrypts_data_in_transit: boolean;
    handles_pii_or_phi: boolean;
    mfa_enforced: boolean;
    recent_breaches_past_24m: boolean;
    raw_security_score?: number; // 0-100 fallback
  };
  compliance: {
    gdpr_ccpa_compliant: boolean;
    third_party_audit_frequency_months: number;
    disaster_recovery_plan_tested: boolean;
    background_checks_performed: boolean;
    raw_compliance_score?: number;
  };
  financial: {
    annual_revenue_usd: number;
    profitable_past_12m: boolean;
    duns_number_provided: boolean;
    financial_litigation_pending: boolean;
    raw_financial_score?: number;
  };
  operational: {
    sla_uptime_guarantee_percent: number;
    incident_response_time_hours: number;
    single_point_of_failure: boolean;
    raw_operational_score?: number;
  };
}

export interface VendorScore {
  id?: string;
  vendor_id: string;
  assessment_id?: string;
  overall_score: number;
  security_score: number;
  compliance_score: number;
  financial_score: number;
  operational_score: number;
  zone: RiskZone;
  risk_level: RiskLevel;
  calculated_fee: number;
  breakdown: {
    security_weight: number;
    compliance_weight: number;
    financial_weight: number;
    operational_weight: number;
    critical_overrides: string[];
    calculation_timestamp: string;
  };
  calculated_at: string;
}

export interface DocumentInsight {
  id: string;
  vendor_id: string;
  document_id?: string;
  insight_type: "contract_clause" | "risk_summary" | "gap_analysis" | "recommendation";
  title: string;
  content: string;
  severity: "low" | "medium" | "high" | "critical";
  created_at: string;
}

export interface AuditLog {
  id: string;
  org_id: string;
  user_id?: string;
  user_name?: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details?: Record<string, any>;
  created_at: string;
}
