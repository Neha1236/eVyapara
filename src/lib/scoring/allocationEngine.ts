import { TMCZone, TMCVendor } from "@/lib/data/tmcData";

export interface AllocationEngineResult {
  allocationScore: number; // 0-100
  recommendationLevel: "Highly Recommended" | "Recommended" | "Moderate Match" | "Not Recommended";
  reasons: string[];
  capacityRatioPct: number;
  categoryMatch: boolean;
  scoreBreakdown: {
    capacityScore: number;
    footfallScore: number;
    categoryScore: number;
    preferredWardBonus: number;
    riskPenalty: number;
  };
}

/**
 * Deterministic Allocation Engine for Thiruvananthapuram Municipal Corporation.
 * Evaluates match quality between a Vendor and a Candidate Zone.
 */
export function calculateVendorAllocationScore(
  vendor: { businessCategory: string; preferredWard?: string; riskScore?: number },
  zone: TMCZone
): AllocationEngineResult {
  const reasons: string[] = [];

  // 1. Capacity Score (0-30 pts)
  const capacityRatioPct = Math.round((zone.available / zone.capacity) * 100);
  let capacityScore = 0;
  if (zone.available > 0) {
    if (capacityRatioPct >= 30) {
      capacityScore = 30;
      reasons.push(`Ample available capacity (${zone.available} slots open out of ${zone.capacity})`);
    } else if (capacityRatioPct >= 10) {
      capacityScore = 20;
      reasons.push(`Moderate available capacity (${zone.available} slots remaining)`);
    } else {
      capacityScore = 10;
      reasons.push(`Limited capacity remaining (${zone.available} slots left)`);
    }
  } else {
    capacityScore = 0;
    reasons.push("Zone is currently at 100% full capacity");
  }

  // 2. Footfall & Customer Traffic Score (0-25 pts)
  let footfallScore = 10;
  if (zone.footfall === "Very High") {
    footfallScore = 25;
    reasons.push("Extremely high commercial customer footfall");
  } else if (zone.footfall === "High") {
    footfallScore = 20;
    reasons.push("High customer footfall corridor");
  } else if (zone.footfall === "Medium") {
    footfallScore = 14;
    reasons.push("Steady medium footfall density");
  } else {
    footfallScore = 8;
  }

  // 3. Category Match Score (0-25 pts)
  const vendorCatLower = vendor.businessCategory.toLowerCase();
  const categoryMatch = zone.allowedCategories.some(
    (allowed) =>
      allowed.toLowerCase().includes(vendorCatLower) ||
      vendorCatLower.includes(allowed.toLowerCase()) ||
      allowed.toLowerCase().split(" ")[0] === vendorCatLower.split(" ")[0]
  );

  let categoryScore = 10;
  if (categoryMatch) {
    categoryScore = 25;
    reasons.push(`Optimal category match for "${vendor.businessCategory}"`);
  } else {
    reasons.push("General commercial category permissions apply");
  }

  // 4. Preferred Ward Bonus (0-10 pts)
  let preferredWardBonus = 0;
  if (
    vendor.preferredWard &&
    zone.wardName.toLowerCase().includes(vendor.preferredWard.toLowerCase())
  ) {
    preferredWardBonus = 10;
    reasons.push(`Direct alignment with vendor's registered home ward (${zone.wardName})`);
  }

  // 5. Risk Penalty (0 to -20 pts)
  let riskPenalty = 0;
  if (zone.riskLevel === "Critical" || zone.status === "restricted") {
    riskPenalty += 15;
    reasons.push("Safety or congestion restriction penalty applied");
  } else if (zone.riskLevel === "High") {
    riskPenalty += 8;
  }

  if (vendor.riskScore && vendor.riskScore > 30) {
    riskPenalty += 5;
  }

  // Total Score Computation
  const rawTotal = capacityScore + footfallScore + categoryScore + preferredWardBonus - riskPenalty;
  const allocationScore = Math.min(100, Math.max(0, Math.round(rawTotal)));

  let recommendationLevel: AllocationEngineResult["recommendationLevel"] = "Moderate Match";
  if (allocationScore >= 85) {
    recommendationLevel = "Highly Recommended";
  } else if (allocationScore >= 70) {
    recommendationLevel = "Recommended";
  } else if (allocationScore >= 50) {
    recommendationLevel = "Moderate Match";
  } else {
    recommendationLevel = "Not Recommended";
  }

  return {
    allocationScore,
    recommendationLevel,
    reasons,
    capacityRatioPct,
    categoryMatch,
    scoreBreakdown: {
      capacityScore,
      footfallScore,
      categoryScore,
      preferredWardBonus,
      riskPenalty,
    },
  };
}
