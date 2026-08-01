import { RiskZone } from "@/types";
import { FeeStructureConfig } from "./types";

export const DEFAULT_FEE_CONFIG: FeeStructureConfig = {
  base_fee_zone_1: 15000,
  base_fee_zone_2: 8500,
  base_fee_zone_3: 3500,
  base_fee_zone_4: 1200,
  spend_tier_multipliers: {
    under_100k: 1.0,
    under_1m: 1.25,
    over_1m: 1.6,
  },
};

export interface FeeCalculationResult {
  total_fee: number;
  base_fee: number;
  spend_multiplier: number;
}

/**
 * Calculates risk-adjusted vendor monitoring/assessment fee deterministically.
 */
export function calculateVendorFee(
  zone: RiskZone,
  annualSpend: number,
  config: FeeStructureConfig = DEFAULT_FEE_CONFIG
): FeeCalculationResult {
  let base_fee = config.base_fee_zone_4;

  switch (zone) {
    case "zone_1":
      base_fee = config.base_fee_zone_1;
      break;
    case "zone_2":
      base_fee = config.base_fee_zone_2;
      break;
    case "zone_3":
      base_fee = config.base_fee_zone_3;
      break;
    case "zone_4":
    default:
      base_fee = config.base_fee_zone_4;
      break;
  }

  let spend_multiplier = config.spend_tier_multipliers.under_100k;
  if (annualSpend >= 1000000) {
    spend_multiplier = config.spend_tier_multipliers.over_1m;
  } else if (annualSpend >= 100000) {
    spend_multiplier = config.spend_tier_multipliers.under_1m;
  }

  const total_fee = Math.round(base_fee * spend_multiplier);

  return {
    total_fee,
    base_fee,
    spend_multiplier,
  };
}
