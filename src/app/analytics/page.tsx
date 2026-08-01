"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  ShieldAlert,
  DollarSign,
  PieChart,
  Layers,
  CheckCircle2,
  MapPin,
  Sparkles,
  AlertTriangle,
  Zap,
  ArrowUpRight,
  TrendingDown,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { MetricCard } from "@/components/ui/MetricCard";
import { useLanguage } from "@/lib/context/LanguageContext";
import { formatCurrency } from "@/lib/utils";

export default function ZoneAnalyticsPage() {
  const { language } = useLanguage();
  const isMalayalam = language === "ml";
  const [stats, setStats] = useState<any>(null);
  const [zones, setZones] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadAnalyticsData() {
      try {
        const [sRes, zRes, vRes] = await Promise.all([
          fetch("/api/stats"),
          fetch("/api/zones"),
          fetch("/api/vendors"),
        ]);
        const sData = await sRes.json();
        const zData = await zRes.json();
        const vData = await vRes.json();

        if (sData.success) setStats(sData.stats);
        if (zData.success) setZones(zData.zones || []);
        if (vData.success) setVendors(vData.vendors || []);
      } finally {
        setIsLoading(false);
      }
    }
    loadAnalyticsData();
  }, []);

  const totalCapacity = zones.reduce((acc, z) => acc + (z.capacity || 0), 0);
  const totalOccupied = zones.reduce((acc, z) => acc + (z.occupied || 0), 0);
  const utilizationPct = totalCapacity > 0 ? Math.round((totalOccupied / totalCapacity) * 100) : 0;
  const totalRevenueCollected = vendors.reduce((acc, v) => acc + (v.annualFeeINR || 0), 0);
  const approvedCount = vendors.filter((v) => v.permitStatus === "valid").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
            <span>{isMalayalam ? "തീരുമാന പിന്തുണ" : "Decision Support"}</span>
            <span>/</span>
            <span>{isMalayalam ? "വിശകലനം" : "Analytics"}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display mt-0.5">
            {isMalayalam ? "വിശകലനം" : "Analytics"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time municipal monitoring
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full text-xs font-black bg-blue-600 text-white shadow-xs">
            🤖 AI Powered
          </span>
          <Button variant="primary" size="sm" className="rounded-xl" leftIcon={<BarChart3 className="w-4 h-4" />}>
            {isMalayalam ? "വിവരങ്ങൾ ഡൗൺലോഡ് ചെയ്യുക" : "Export Report"}
          </Button>
        </div>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title={isMalayalam ? "വ്യാപാരികൾ" : "Vendors"}
          value={isLoading ? "..." : `${approvedCount} Approved`}
          subtitle={`Out of ${vendors.length} total registered`}
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
          variant="zone_4"
        />

        <MetricCard
          title={isMalayalam ? "വരുമാനം" : "Revenue"}
          value={isLoading ? "..." : formatCurrency(totalRevenueCollected)}
          subtitle="Annual TMC Treasury Revenue"
          icon={<DollarSign className="w-5 h-5" />}
        />

        <MetricCard
          title={isMalayalam ? "ശേഷി" : "Capacity"}
          value={isLoading ? "..." : `${utilizationPct}%`}
          subtitle={`${totalOccupied} Occupied / ${totalCapacity} Total Stalls`}
          icon={<PieChart className="w-5 h-5" />}
          variant="zone_3"
        />

        <MetricCard
          title={isMalayalam ? "അപേക്ഷകൾ" : "Applications"}
          value={isLoading ? "..." : `${stats?.pendingApplications || 0} Pending`}
          subtitle="Town Vending Committee Queue"
          icon={<Layers className="w-5 h-5" />}
          variant="zone_2"
        />
      </div>

      {/* SMART INSIGHTS LIGHT SECTION */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-lg">🤖</span>
            <h2 className="text-lg font-black text-slate-900 font-display">
              {isMalayalam ? "സ്മാർട്ട് വിവരങ്ങൾ" : "Smart Insights"}
            </h2>
          </div>
          <span className="text-xs text-slate-500 font-medium">Predictive capacity & ward expansion recommendations</span>
        </div>

        {/* 6 SOFT-COLORED LIGHT INSIGHT CARDS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Card 1: Most Crowded Zones */}
          <div className="p-4 rounded-2xl bg-rose-50/80 border border-rose-200 space-y-2 text-rose-950 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-200">
                Congestion Alert
              </span>
              <span className="text-xs font-mono font-bold text-rose-700">92% Occupied</span>
            </div>
            <h4 className="text-sm font-extrabold text-slate-900">Chalai Market Heritage Corridor</h4>
            <p className="text-xs text-slate-600 font-medium">
              High footfall density with limited emergency clearance. Recommended restricting new permits.
            </p>
          </div>

          {/* Card 2: Best Zones for New Vendors */}
          <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-2 text-emerald-950 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                Recommended Zone
              </span>
              <span className="text-xs font-mono font-bold text-emerald-700">45% Available</span>
            </div>
            <h4 className="text-sm font-extrabold text-slate-900">Pazhavangadi Commercial Square</h4>
            <p className="text-xs text-slate-600 font-medium">
              High customer purchasing index with 18 open verified stalls ready for allocation.
            </p>
          </div>

          {/* Card 3: Zones Nearing Full Capacity */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-2 text-amber-950 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                Capacity Warning
              </span>
              <span className="text-xs font-mono font-bold text-amber-700">88% Occupied</span>
            </div>
            <h4 className="text-sm font-extrabold text-slate-900">Thampanoor Station Road Corridor</h4>
            <p className="text-xs text-slate-600 font-medium">
              Only 5 slots remaining out of 40 capacity. High demand for food & beverage carts.
            </p>
          </div>

          {/* Card 4: Predicted Future Congestion */}
          <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200 space-y-2 text-blue-950 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200">
                Demand Forecast
              </span>
              <span className="text-xs font-mono font-bold text-blue-700">+14% Footfall</span>
            </div>
            <h4 className="text-sm font-extrabold text-slate-900">Festival Season Surge (Aug-Sept)</h4>
            <p className="text-xs text-slate-600 font-medium">
              AI models predict 14% increase in pedestrian footfall across East Fort and Palayam corridors.
            </p>
          </div>

          {/* Card 5: Recommended Expansion Areas */}
          <div className="p-4 rounded-2xl bg-indigo-50/80 border border-indigo-200 space-y-2 text-indigo-950 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-100 text-indigo-800 border border-indigo-200">
                Expansion Suggestion
              </span>
              <span className="text-xs font-mono font-bold text-indigo-700">+25 New Slots</span>
            </div>
            <h4 className="text-sm font-extrabold text-slate-900">Kazhakoottam IT Corridor (Ward 1)</h4>
            <p className="text-xs text-slate-600 font-medium">
              High evening food cart demand near Technopark phase gates. Committee should open Phase 2 zone.
            </p>
          </div>

          {/* Card 6: Daily Vendor Demand Trends */}
          <div className="p-4 rounded-2xl bg-purple-50/80 border border-purple-200 space-y-2 text-purple-950 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-100 text-purple-800 border border-purple-200">
                Revenue Prediction
              </span>
              <span className="text-xs font-mono font-bold text-purple-700">Peak 5 PM - 9 PM</span>
            </div>
            <h4 className="text-sm font-extrabold text-slate-900">Evening Rotational Vending Demand</h4>
            <p className="text-xs text-slate-600 font-medium">
              78% of mobile vendors operate in evening slots. Recommending rotational shift allocation.
            </p>
          </div>
        </div>
      </div>

      {/* Zone Capacity Breakdown */}
      <Card variant="default">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{isMalayalam ? "മേഖലാ ശേഷിയും തത്സമയ വിവരണവും" : "Vending Zone Capacity & Occupancy Matrix"}</CardTitle>
              <CardDescription>Live database metrics for TMC street vending corridors.</CardDescription>
            </div>
            <Badge variant="highlight">SQLite Live Aggregations</Badge>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {zones.map((z) => {
              const uPct = z.capacity > 0 ? Math.round((z.occupied / z.capacity) * 100) : 0;
              return (
                <div key={z.id || z.zoneId} className="p-5 rounded-2xl bg-white border-2 border-slate-200 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-700 font-mono uppercase">{z.wardName}</span>
                    <Badge variant={uPct >= 90 ? "zone_1" : "zone_4"}>{uPct}% Full</Badge>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 font-display">{z.zoneName}</h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Occupied: <strong className="text-slate-900">{z.occupied}</strong> / Total: <strong className="text-slate-900">{z.capacity}</strong> (Available: <strong className="text-emerald-700">{z.available}</strong>)
                  </p>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full ${uPct >= 90 ? "bg-rose-600" : "bg-emerald-600"}`}
                      style={{ width: `${uPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                    Daily Fee: {formatCurrency(z.dailyFeeINR)} / day
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
