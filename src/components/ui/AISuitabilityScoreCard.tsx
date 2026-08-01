"use client";

import React, { useMemo } from "react";
import { Sparkles, CheckCircle2, TrendingUp, Target, MapPin, Users, Activity } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useLanguage } from "@/lib/context/LanguageContext";
import { calculateAISuitabilityScore } from "@/lib/scoring/aiPricingEngine";

export interface AISuitabilityScoreCardProps {
  businessCategory?: string;
  preferredWard?: string;
  stallSize?: string;
  className?: string;
}

export function AISuitabilityScoreCard({
  businessCategory = "Food Cart / Fast Food",
  preferredWard = "Chalai",
  stallSize = "6x4 ft Standard Pod",
  className = "",
}: AISuitabilityScoreCardProps) {
  const { language } = useLanguage();
  const isMalayalam = language === "ml";

  const scoreData = useMemo(() => {
    return calculateAISuitabilityScore(businessCategory, preferredWard, stallSize);
  }, [businessCategory, preferredWard, stallSize]);

  return (
    <Card variant="default" className={`p-6 border-2 border-slate-300 bg-white shadow-sm space-y-4 ${className}`}>
      {/* Header Badge */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
            🤖
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-slate-900 font-display">
                {isMalayalam ? "AI യോഗ്യതാ സ്കോർ" : "AI Suitability Score"}
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-900 text-white">
                🤖 AI Powered
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              {isMalayalam ? "അൽഗോരിതം അടിസ്ഥാനമാക്കിയുള്ള സ്കോർ വിശകലനം" : "Multi-factor algorithmic match rating"}
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-3xl font-black text-blue-700 font-mono">
            {scoreData.overallScore}
            <span className="text-sm font-extrabold text-slate-400">/100</span>
          </span>
        </div>
      </div>

      {/* Progress Bars Breakdown */}
      <div className="space-y-3 pt-1">
        {/* 1. Location Match */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-700 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-blue-600" />
              {isMalayalam ? "സ്ഥലപ്പൊരുത്തം (Location Match)" : "Location Match"}
            </span>
            <span className="font-mono text-blue-700">{scoreData.locationMatchPct}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-700"
              style={{ width: `${scoreData.locationMatchPct}%` }}
            />
          </div>
        </div>

        {/* 2. Business Demand */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-700 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              {isMalayalam ? "വ്യാപാര ഡിമാൻഡ് (Business Demand)" : "Business Demand"}
            </span>
            <span className="font-mono text-emerald-700">{scoreData.businessDemandPct}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-emerald-600 h-2.5 rounded-full transition-all duration-700"
              style={{ width: `${scoreData.businessDemandPct}%` }}
            />
          </div>
        </div>

        {/* 3. Traffic Suitability */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-700 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-purple-600" />
              {isMalayalam ? "തിരക്ക് അനുയോജ്യത (Traffic Suitability)" : "Traffic Suitability"}
            </span>
            <span className="font-mono text-purple-700">{scoreData.trafficSuitabilityPct}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-purple-600 h-2.5 rounded-full transition-all duration-700"
              style={{ width: `${scoreData.trafficSuitabilityPct}%` }}
            />
          </div>
        </div>

        {/* 4. Zone Capacity */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-700 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-amber-600" />
              {isMalayalam ? "മേഖലാ ശേഷി (Zone Capacity)" : "Zone Capacity"}
            </span>
            <span className="font-mono text-amber-700">{scoreData.zoneCapacityPct}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-amber-500 h-2.5 rounded-full transition-all duration-700"
              style={{ width: `${scoreData.zoneCapacityPct}%` }}
            />
          </div>
        </div>
      </div>
    </Card>
  );
}
