"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import { Select } from "@/components/ui/Select";
import { calculateVendorAllocationScore } from "@/lib/scoring/allocationEngine";

export default function RealTimeAllocationPage() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [zones, setZones] = useState<any[]>([]);
  const [allocationsList, setAllocationsList] = useState<any[]>([]);
  const [selectedVendorId, setSelectedVendorId] = useState("");
  const [selectedZoneId, setSelectedZoneId] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [vRes, zRes, aRes] = await Promise.all([
        fetch("/api/vendors"),
        fetch("/api/zones"),
        fetch("/api/allocations"),
      ]);
      const vData = await vRes.json();
      const zData = await zRes.json();
      const aData = await aRes.json();

      if (vData.success && vData.vendors?.length > 0) {
        setVendors(vData.vendors);
        if (!selectedVendorId) setSelectedVendorId(vData.vendors[0].id || vData.vendors[0].vendorId);
      }

      if (zData.success && zData.zones?.length > 0) {
        // Parse allowedCategories if stored as JSON string
        const parsedZones = zData.zones.map((z: any) => ({
          ...z,
          allowedCategories: typeof z.allowedCategories === "string" ? JSON.parse(z.allowedCategories || "[]") : z.allowedCategories,
        }));
        setZones(parsedZones);
        if (!selectedZoneId) setSelectedZoneId(parsedZones[0].id || parsedZones[0].zoneId);
      }

      if (aData.success && aData.allocations) {
        setAllocationsList(aData.allocations);
      }
    } catch (e) {
      console.error("Error loading allocation engine data:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    const interval = setInterval(() => {
      loadData();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const currentVendor = vendors.find((v) => v.id === selectedVendorId || v.vendorId === selectedVendorId) || vendors[0];
  const currentZone = zones.find((z) => z.id === selectedZoneId || z.zoneId === selectedZoneId) || zones[0];

  const evalResult =
    currentVendor && currentZone
      ? calculateVendorAllocationScore(
          {
            businessCategory: currentVendor.businessCategory,
            preferredWard: currentVendor.preferredWard,
            riskScore: currentVendor.riskScore,
          },
          currentZone
        )
      : {
          allocationScore: 90,
          recommendationLevel: "Highly Recommended" as const,
          reasons: ["Valid permit and zone alignment"],
          capacityRatioPct: 50,
          categoryMatch: true,
          scoreBreakdown: { capacityScore: 30, footfallScore: 25, categoryScore: 25, preferredWardBonus: 10, riskPenalty: 0 },
        };

  const handlePerformAllocation = async () => {
    if (!currentVendor || !currentZone) return;

    if (currentVendor.permitStatus !== "valid") {
      alert(`Allocation Guard: Vendor "${currentVendor.name}" cannot be allocated a stall until their permit application is officially approved by the TMC Town Vending Committee.`);
      return;
    }

    try {
      const res = await fetch("/api/allocations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId: currentVendor.id || currentVendor.vendorId,
          zoneId: currentZone.id || currentZone.zoneId,
          allocationScore: evalResult.allocationScore,
          reasons: evalResult.reasons,
          allocatedBy: "TMC Real-Time Allocation Engine",
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert(`Vendor "${currentVendor.name}" allocated to ${currentZone.zoneName} (${data.allocation.slotNumber})!`);
        loadData();
      } else {
        alert(`Allocation Failed: ${data.error}`);
      }
    } catch (e: any) {
      alert(`Allocation Error: ${e.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
            <span>Automation</span>
            <span>/</span>
            <span>Real-Time Allocation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display mt-0.5">
            Real-Time Vendor Spot Allocation Engine
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Deterministic match evaluation, capacity balancing, double-allocation prevention, and persistent Prisma database storage.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={handlePerformAllocation}
          disabled={!currentZone || currentZone.available === 0}
          leftIcon={<Sparkles className="w-4 h-4 text-amber-300" />}
        >
          Run Instant Allocation Match
        </Button>
      </div>

      {/* Allocation Scoring Recommendation Inspector Card */}
      <Card variant="glow" className="p-6 border-2 border-blue-300 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-blue-200">
          <div>
            <div className="flex items-center space-x-2 text-xs font-extrabold text-blue-800 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>Allocation Match Calculator</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 font-display mt-0.5">
              Live Vendor vs Zone Match Calculator
            </h2>
          </div>

          <Badge variant="zone_4">Deterministic Scoring & Transactional Locking</Badge>
        </div>

        {/* Vendor & Zone Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Select Monitored Vendor"
            value={selectedVendorId}
            onChange={(e) => setSelectedVendorId(e.target.value)}
            options={vendors.map((v) => ({
              label: `${v.name} (${v.businessCategory})`,
              value: v.id || v.vendorId,
            }))}
          />

          <Select
            label="Select Target Vending Zone"
            value={selectedZoneId}
            onChange={(e) => setSelectedZoneId(e.target.value)}
            options={zones.map((z) => ({
              label: `${z.zoneName} (${z.wardName})`,
              value: z.id || z.zoneId,
            }))}
          />
        </div>

        {/* Scoring Engine Live Inspector Output Box */}
        {currentVendor && currentZone && (
          <div className="p-5 bg-white rounded-2xl border-2 border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xs">
            <div className="space-y-3 flex-1">
              <div className="flex items-center space-x-3">
                <span className="px-3 py-1 rounded-full text-xs font-black bg-blue-100 text-blue-900 border border-blue-300">
                  Score: {evalResult.allocationScore} / 100
                </span>
                <span className="text-xs font-bold text-emerald-800">
                  {evalResult.recommendationLevel}
                </span>
              </div>

              <div>
                <h3 className="text-lg font-extrabold text-slate-900 font-display">
                  Recommended Spot: {currentZone.zoneName}
                </h3>
                <p className="text-xs text-slate-500">
                  Ward: {currentZone.wardName} (Ward {currentZone.wardNumber}) • Available Slots: {currentZone.available} / {currentZone.capacity}
                </p>
              </div>

              {/* Reasons Bullets */}
              <div className="space-y-1">
                <p className="text-[11px] font-bold text-slate-500 uppercase">Match Reasons:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {evalResult.reasons.map((reason, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-xs text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col space-y-2 shrink-0">
              <Button
                variant="primary"
                onClick={handlePerformAllocation}
                disabled={currentZone.available === 0}
              >
                Allocate Vendor
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Live Allocation Activity Table */}
      <Card variant="default">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Municipal Slot Allocations</CardTitle>
            <span className="text-xs text-slate-500 font-medium">TMC Town Vending Registry</span>
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Allocation ID</TableHead>
                <TableHead>Vendor Name</TableHead>
                <TableHead>Allocated Zone & Ward</TableHead>
                <TableHead>Assigned Slot</TableHead>
                <TableHead>Allocation Score</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-6 text-xs text-slate-500">
                    Loading allocations from SQLite database...
                  </TableCell>
                </TableRow>
              ) : allocationsList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-6 text-xs text-slate-500">
                    No allocations recorded yet.
                  </TableCell>
                </TableRow>
              ) : (
                allocationsList.map((alc) => (
                  <TableRow key={alc.id || alc.allocationId}>
                    <TableCell>
                      <span className="font-bold text-blue-700">{alc.allocationId}</span>
                    </TableCell>

                    <TableCell>
                      <span className="font-bold text-slate-900">{alc.vendor?.name || alc.vendorName || "Vendor"}</span>
                    </TableCell>

                    <TableCell>
                      <div>
                        <p className="font-semibold text-slate-900">{alc.zone?.zoneName || alc.zoneName}</p>
                        <p className="text-xs text-slate-500">{alc.zone?.wardName || alc.wardName}</p>
                      </div>
                    </TableCell>

                    <TableCell>
                      <span className="font-mono text-xs font-bold text-slate-900">{alc.slotNumber}</span>
                    </TableCell>

                    <TableCell>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200">
                        {alc.allocationScore} / 100
                      </span>
                    </TableCell>

                    <TableCell>
                      <span className="text-xs text-slate-600">{alc.allocationDate}</span>
                    </TableCell>

                    <TableCell className="text-right flex items-center justify-end space-x-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                          alc.status === "allocated"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-rose-50 text-rose-800 border border-rose-200"
                        }`}
                      >
                        {alc.status}
                      </span>

                      {alc.status === "allocated" && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={async () => {
                            if (confirm(`Are you sure you want to revoke allocation ${alc.allocationId} for ${alc.vendor?.name}?`)) {
                              try {
                                const res = await fetch(`/api/allocations?id=${alc.id}`, { method: "DELETE" });
                                const data = await res.json();
                                if (data.success) {
                                  alert(`Allocation ${alc.allocationId} revoked successfully. Stall released and zone capacity updated.`);
                                  loadData();
                                } else {
                                  alert(`Failed to revoke allocation: ${data.error}`);
                                }
                              } catch (err: any) {
                                alert(`Error revoking allocation: ${err.message}`);
                              }
                            }
                          }}
                        >
                          Revoke
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
