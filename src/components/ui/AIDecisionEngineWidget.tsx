"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Zap,
  MapPin,
  RefreshCw,
  Activity,
  DollarSign,
  Users,
  Layers,
  Brain,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/lib/context/LanguageContext";

export interface AIDecisionEngineWidgetProps {
  stats?: {
    totalVendors: number;
    pendingApplications: number;
    allocatedStalls: number;
    availableStalls: number;
    monthlyCollectionINR: number;
  };
  className?: string;
}

export function AIDecisionEngineWidget({
  stats = {
    totalVendors: 124,
    pendingApplications: 8,
    allocatedStalls: 68,
    availableStalls: 35,
    monthlyCollectionINR: 2450000,
  },
  className = "",
}: AIDecisionEngineWidgetProps) {
  const { language } = useLanguage();
  const isMalayalam = language === "ml";
  const [lastUpdated, setLastUpdated] = useState("Just now");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setLastUpdated("Just now");
      setIsRefreshing(false);
    }, 600);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setLastUpdated("Updated 1 min ago");
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const recommendationsList = [
    {
      dotColor: "bg-rose-500/90",
      badgeClass: "bg-rose-100/80 text-rose-800 border-rose-200/80",
      title: isMalayalam ? "തിരക്ക് മുന്നറിയിപ്പ്" : "Congestion Alert",
      desc: isMalayalam
        ? "ഈസ്റ്റ് ഫോർട്ട് കച്ചവട മേഖലയിലെ തിരക്ക് 92% എത്തും."
        : "East Fort nearing capacity (92% occupied).",
      timestamp: "Updated 2 mins ago",
    },
    {
      dotColor: "bg-emerald-600/90",
      badgeClass: "bg-emerald-100/80 text-emerald-800 border-emerald-200/80",
      title: isMalayalam ? "ശുപാർശിത സ്ഥലം" : "Recommended Zone",
      desc: isMalayalam
        ? "മികച്ച ഉപയോഗത്തിനായി 4 ചാക്കച്ചവടക്കാരെ പാളയത്തിലേക്ക് മാറ്റുക."
        : "Shift 4 tea vendors to Palayam for better space utilization.",
      timestamp: "Updated 3 mins ago",
    },
    {
      dotColor: "bg-blue-600/90",
      badgeClass: "bg-blue-100/80 text-blue-800 border-blue-200/80",
      title: isMalayalam ? "വ്യാപന നിർദ്ദേശം" : "Expansion Suggestion",
      desc: isMalayalam
        ? "തമ്പാനൂരിനടുത്ത് 10 പുതിയ കച്ചവട സ്റ്റാളുകൾ തുറക്കുക."
        : "Recommend opening 10 new stalls at Thampanoor station corridor.",
      timestamp: "Updated 5 mins ago",
    },
    {
      dotColor: "bg-amber-600/90",
      badgeClass: "bg-amber-100/80 text-amber-800 border-amber-200/80",
      title: isMalayalam ? "വരുമാന പ്രവചനം" : "Revenue Insight",
      desc: isMalayalam
        ? "ചാല മാർക്കറ്റിൽ പഴവ്യാപാരികൾക്ക് 22% കൂടുതൽ വിൽപ്പന ലഭിക്കുന്നു."
        : "Fruit vendors perform 22% better in Chalai Market.",
      timestamp: "Updated 6 mins ago",
    },
    {
      dotColor: "bg-emerald-600/90",
      badgeClass: "bg-emerald-100/80 text-emerald-800 border-emerald-200/80",
      title: isMalayalam ? "ഡിമാൻഡ് പ്രവചനം" : "Demand Forecast",
      desc: isMalayalam
        ? "ഭക്ഷണ വണ്ടികൾക്ക് വൈകുന്നേരം 5 മണിക്കും 9 മണിക്കും ഇടയിൽ ഉയർന്ന ഡിമാൻഡ്."
        : "Food carts experience peak demand between 5 PM and 9 PM.",
      timestamp: "Updated 8 mins ago",
    },
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Executive Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-slate-200">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
            🤖
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-slate-900 font-display">
                {isMalayalam ? "AI വിവരങ്ങൾ" : "AI Insights"}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-600 text-white shadow-xs">
                🤖 AI Powered
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {isMalayalam ? "തത്സമയ നഗരസഭ നിരീക്ഷണം" : "Real-time municipal monitoring & automated decision support"}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 text-xs text-slate-500 font-medium bg-slate-100 px-2.5 py-1 rounded-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Live • {lastUpdated}</span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="text-xs font-bold text-slate-700 bg-white border-slate-200 hover:bg-slate-50 rounded-xl shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${isRefreshing ? "animate-spin text-blue-600" : ""}`} />
            {isMalayalam ? "പുതുക്കുക" : "Refresh AI Insights"}
          </Button>
        </div>
      </div>

      {/* TOP ROW – AI SUMMARY METRICS (4 CARDS ONLY) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Congestion (%) */}
        <Card variant="default" className="p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Congestion</span>
            <Activity className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-black text-rose-700 font-mono">92%</p>
          <p className="text-[11px] text-slate-500 font-medium">East Fort Corridor</p>
        </Card>

        {/* 2. Best Recommended Zone */}
        <Card variant="default" className="p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Best Zone</span>
            <MapPin className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl font-black text-slate-900 font-display truncate">Palayam</p>
          <p className="text-[11px] text-emerald-700 font-semibold">35% Open Stalls</p>
        </Card>

        {/* 3. Revenue Prediction */}
        <Card variant="default" className="p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Revenue</span>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-blue-700 font-mono">₹1.8 L</p>
          <p className="text-[11px] text-slate-500 font-medium">Daily Target Forecast</p>
        </Card>

        {/* 4. AI Confidence Score */}
        <Card variant="default" className="p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">AI Score</span>
            <Sparkles className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">95%</p>
          <p className="text-[11px] text-slate-500 font-medium">Allocation Accuracy</p>
        </Card>
      </div>

      {/* MIDDLE ROW – AI RECOMMENDATIONS PANEL WITH WARM HIGHLIGHTED BACKGROUND */}
      <div className="p-5 rounded-2xl bg-[#FFFDF5] border border-[#F3E2A9] shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#F5E6B8]/70 pb-3">
          <div className="flex items-center space-x-2">
            <Brain className="w-4.5 h-4.5 text-amber-700 shrink-0" />
            <h3 className="text-sm font-black text-slate-900 font-display uppercase tracking-wider">
              {isMalayalam ? "AI ശുപാർശകൾ" : "AI Recommendations"}
            </h3>
          </div>
          <span className="text-xs font-extrabold text-amber-900/80 bg-amber-100/60 px-2.5 py-0.5 rounded-full border border-amber-200/60">
            5 Active Insights
          </span>
        </div>

        <div className="space-y-2.5">
          {recommendationsList.map((rec, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-[#FFFCF2] hover:bg-[#FFF7E3] border border-[#F5E6B8]/60 transition-colors shadow-2xs flex items-center justify-between gap-4 group"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${rec.dotColor}`} />
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black text-slate-900">{rec.title}</span>
                    <span className={`px-2 py-0.2 rounded text-[10px] font-extrabold border ${rec.badgeClass}`}>
                      {rec.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 font-medium truncate sm:whitespace-normal">{rec.desc}</p>
                </div>
              </div>

              <span className="text-[11px] text-slate-400 font-mono shrink-0 font-medium">
                {rec.timestamp}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* BOTTOM ROW – LIVE MUNICIPAL STATISTICS (4 CLEAN CARDS) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Vendors */}
        <Card variant="default" className="p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Total Vendors</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 font-display">{stats.totalVendors}</p>
          <p className="text-[11px] text-slate-500 font-medium">Approved Registry</p>
        </Card>

        {/* Pending Applications */}
        <Card variant="default" className="p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-amber-800 uppercase tracking-wider">Pending Apps</span>
            <Layers className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-amber-900 font-mono">{stats.pendingApplications}</p>
          <p className="text-[11px] text-slate-500 font-medium">Officer Review Queue</p>
        </Card>

        {/* Available Capacity */}
        <Card variant="default" className="p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider">Available Capacity</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-700 font-mono">{stats.availableStalls} Stalls</p>
          <p className="text-[11px] text-slate-500 font-medium">Unallocated Open Spots</p>
        </Card>

        {/* Total Revenue */}
        <Card variant="default" className="p-4 rounded-2xl border border-slate-200 shadow-xs space-y-1 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-blue-800 uppercase tracking-wider">Total Revenue</span>
            <DollarSign className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-blue-800 font-mono">₹24.5 L</p>
          <p className="text-[11px] text-slate-500 font-medium">Annual License Treasury</p>
        </Card>
      </div>
    </div>
  );
}
