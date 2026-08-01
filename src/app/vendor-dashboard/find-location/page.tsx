"use client";

import React, { useState, useEffect } from "react";
import {
  CheckCircle2,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useAuth } from "@/lib/context/AuthContext";
import { calculateVendorAllocationScore } from "@/lib/scoring/allocationEngine";
import { formatCurrency } from "@/lib/utils";

export default function FindLocationPage() {
  const { activeVendor } = useAuth();

  const [category, setCategory] = useState<string>(activeVendor?.businessCategory || activeVendor?.category || "FOOD_BEVERAGE");
  const [preferredWard, setPreferredWard] = useState(activeVendor?.preferredWard || "all");
  const [maxFee, setMaxFee] = useState(250);
  const [zones, setZones] = useState<any[]>([]);

  useEffect(() => {
    async function loadZones() {
      try {
        const res = await fetch("/api/zones");
        const data = await res.json();
        if (data.success && data.zones) {
          const parsed = data.zones.map((z: any) => ({
            ...z,
            allowedCategories: typeof z.allowedCategories === "string" ? JSON.parse(z.allowedCategories || "[]") : z.allowedCategories,
            riskScore: z.riskScore || 10,
          }));
          setZones(parsed);
        }
      } catch (e) {
        console.error("Error loading zones:", e);
      }
    }
    loadZones();
  }, []);

  // Compute recommendations for all TMC zones
  const recommendations = zones
    .filter((zone) => {
      const matchesWard = preferredWard === "all" || zone.wardName.toLowerCase().includes(preferredWard.toLowerCase());
      const matchesFee = zone.dailyFeeINR <= maxFee;
      return matchesWard && matchesFee;
    })
    .map((zone) => {
      const evaluation = calculateVendorAllocationScore(
        {
          businessCategory: category,
          preferredWard: preferredWard !== "all" ? preferredWard : undefined,
          riskScore: (activeVendor as any).riskScore || 10,
        },
        zone
      );
      return { zone, evaluation };
    })
    .sort((a, b) => b.evaluation.allocationScore - a.evaluation.allocationScore);

  const handleApplyForSpot = async (zone: any) => {
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId: activeVendor?.id || activeVendor?.vendorId,
          requestedZoneId: zone.id || zone.zoneId,
          requestedZoneName: zone.zoneName,
          wardName: `${zone.wardName} (Ward ${zone.wardNumber})`,
          title: `Spot Request for ${zone.zoneName}`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert(`Spot application ${data.application.appId} submitted successfully to SQLite!`);
      } else {
        alert(`Application error: ${data.error}`);
      }
    } catch (e: any) {
      alert(`Error: ${e.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
          <span>Vendor Portal</span>
          <span>/</span>
          <span>Find Best Allocation</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display mt-0.5">
          Find My Best Vending Spot Allocation
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Intelligent location matching engine using TMC ward capacity, footfall, demand, and risk rules.
        </p>
      </div>

      {/* Filter & Criteria Controls */}
      <Card variant="blue" className="p-5 border border-blue-200">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select
            label="Business Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[
              { label: "Fresh Vegetables & Organic Produce", value: "Fresh Vegetables & Organic Produce" },
              { label: "Textiles & Garments", value: "Textiles & Garments" },
              { label: "Artisanal Coffee & Fresh Snacks", value: "Artisanal Coffee & Fresh Snacks" },
              { label: "Seafood Snacks & Coastal Delicacies", value: "Seafood Snacks & Coastal Delicacies" },
              { label: "Tender Coconut & Natural Juices", value: "Tender Coconut & Natural Juices" },
            ]}
          />

          <Select
            label="Preferred TMC Ward"
            value={preferredWard}
            onChange={(e) => setPreferredWard(e.target.value)}
            options={[
              { label: "All Wards in Thiruvananthapuram", value: "all" },
              { label: "Chalai (Ward 39)", value: "Chalai" },
              { label: "East Fort (Ward 38)", value: "East Fort" },
              { label: "Palayam (Ward 26)", value: "Palayam" },
              { label: "Thampanoor (Ward 25)", value: "Thampanoor" },
              { label: "Kazhakoottam (Ward 1)", value: "Kazhakoottam" },
              { label: "Kowdiar (Ward 15)", value: "Kowdiar" },
              { label: "Vizhinjam (Ward 62)", value: "Vizhinjam" },
            ]}
          />

          <Input
            label="Max Daily Fee Preference (₹ INR)"
            type="number"
            value={maxFee}
            onChange={(e) => setMaxFee(Number(e.target.value))}
          />
        </div>
      </Card>

      {/* Recommended Results List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 font-display">
            Ranked Recommendations ({recommendations.length} Zones Match Criteria)
          </h2>
          <span className="text-xs text-slate-500 font-medium">Sorted by Allocation Match Score</span>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {recommendations.map(({ zone, evaluation }, idx) => (
            <div
              key={zone.id || zone.zoneId}
              className="bg-white rounded-2xl p-6 border-2 border-slate-200 shadow-xs hover:border-blue-500 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-6"
            >
              <div className="space-y-3 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-600 text-white">
                    #{idx + 1} Ranked Match
                  </span>
                  <Badge zone={zone.status === "restricted" ? "zone_1" : "zone_4"} />
                  <span className="text-xs font-bold text-slate-500">
                    {zone.wardName} (Ward {zone.wardNumber})
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 font-display">
                    {zone.zoneName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{zone.description}</p>
                </div>

                {/* Key Metrics Pill Row */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <span>Footfall: <strong className="text-slate-900">{zone.footfall}</strong></span>
                  <span>Slots Open: <strong className="text-emerald-700">{zone.available} / {zone.capacity}</strong></span>
                  <span>Demand Score: <strong className="text-blue-700">{zone.demandScore} / 100</strong></span>
                  <span>Daily Fee: <strong className="text-slate-900">{formatCurrency(zone.dailyFeeINR)}</strong></span>
                </div>

                {/* Score Reasons */}
                <div className="space-y-1">
                  <p className="text-[11px] font-bold uppercase text-slate-500">Match Reasons:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {evaluation.reasons.map((r, rIdx) => (
                      <div key={rIdx} className="flex items-center gap-1.5 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Sidebar */}
              <div className="flex flex-col items-center sm:items-end justify-center space-y-3 shrink-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                <div className="text-center sm:text-right">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Allocation Score</p>
                  <p className="text-3xl font-black text-blue-600 font-display">
                    {evaluation.allocationScore}<span className="text-sm text-slate-400 font-normal">/100</span>
                  </p>
                  <span className="text-xs font-bold text-emerald-800">
                    {evaluation.recommendationLevel}
                  </span>
                </div>

                <Button
                  variant="primary"
                  onClick={() => handleApplyForSpot(zone)}
                >
                  Apply For Spot
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
