"use client";

import React, { useMemo } from "react";
import {
  Sparkles,
  CheckCircle2,
  HelpCircle,
  ShieldCheck,
  TrendingUp,
  DollarSign,
  Info,
  Lock,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useLanguage } from "@/lib/context/LanguageContext";
import { calculateAIPricing } from "@/lib/scoring/aiPricingEngine";
import { formatCurrency } from "@/lib/utils";

export interface AIFeeCalculatorCardProps {
  zoneCategory?: string;
  businessCategory?: string;
  stallSize?: string;
  className?: string;
}

export function AIFeeCalculatorCard({
  zoneCategory = "Premium",
  businessCategory = "Food Cart / Fast Food",
  stallSize = "Medium (6x4 ft)",
  className = "",
}: AIFeeCalculatorCardProps) {
  const { language } = useLanguage();
  const isMalayalam = language === "ml";

  const pricing = useMemo(() => {
    return calculateAIPricing({
      zoneCategory,
      businessCategory,
      stallSize,
    });
  }, [zoneCategory, businessCategory, stallSize]);

  return (
    <Card variant="blue" className={`p-6 border-2 border-blue-400 bg-gradient-to-br from-blue-50/90 via-indigo-50/50 to-white shadow-md space-y-5 ${className}`}>
      {/* Top Header Badge */}
      <div className="flex items-center justify-between border-b border-blue-200 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs">
            🤖
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-slate-900 font-display">
                {isMalayalam ? "AI അനുമതി ഫീസ് കണക്കുകൂട്ടൽ" : "AI-Based Fee Calculation"}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-600 text-white shadow-xs flex items-center gap-1">
                🤖 AI Powered
              </span>
            </div>
            <p className="text-xs text-slate-600 font-semibold mt-0.5">
              {isMalayalam ? "തത്സമയ മേഖലയും ബിസിനസ്സ് സ്വഭാവവും അടിസ്ഥാനമാക്കിയ ഫീസ്" : "Dynamic algorithmic pricing based on zone category, business type & space"}
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] font-bold text-slate-500 uppercase block">
            {isMalayalam ? "ആകെ പ്രതിദിന ഫീസ്" : "Total Daily Fee"}
          </span>
          <span className="text-2xl font-black text-blue-700 font-mono">
            {formatCurrency(pricing.totalDailyFeeINR)}
            <span className="text-xs font-bold text-slate-500">/day</span>
          </span>
        </div>
      </div>

      {/* Pricing Formula Breakdown Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-white border border-blue-200 text-xs shadow-xs">
        <div>
          <span className="text-slate-500 font-bold block">{isMalayalam ? "മേഖലാ ഫീസ്" : "Base Zone Fee"}</span>
          <p className="font-extrabold text-slate-900 text-sm font-mono mt-0.5">
            {formatCurrency(pricing.baseZoneFeeINR)}/day
          </p>
          <p className="text-[10px] text-blue-700 font-semibold">{zoneCategory} Zone</p>
        </div>

        <div>
          <span className="text-slate-500 font-bold block">{isMalayalam ? "ബിസിനസ് മാറ്റം" : "Business Category"}</span>
          <p className="font-extrabold text-slate-900 text-sm font-mono mt-0.5">
            +{formatCurrency(pricing.businessModifierINR)}/day
          </p>
          <p className="text-[10px] text-blue-700 font-semibold truncate">{businessCategory}</p>
        </div>

        <div>
          <span className="text-slate-500 font-bold block">{isMalayalam ? "സ്റ്റാൾ വലിപ്പം" : "Stall Size Modifier"}</span>
          <p className="font-extrabold text-slate-900 text-sm font-mono mt-0.5">
            +{formatCurrency(pricing.sizeModifierINR)}/day
          </p>
          <p className="text-[10px] text-blue-700 font-semibold">{stallSize}</p>
        </div>
      </div>

      {/* Read-Only Notice Banner */}
      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs text-amber-900 font-bold">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            {isMalayalam
              ? "വാർഷിക പെർമിറ്റ് ഫീസ്: ₹500 (വ്യാപാരിക്ക് തുക മാറ്റാനാവില്ല)"
              : "Annual Permit Fee: ₹500 • The vendor cannot edit this AI calculated amount."}
          </span>
        </div>
        <span className="font-mono text-xs text-slate-900 bg-amber-200/60 px-2 py-0.5 rounded">Fixed</span>
      </div>

      {/* AI FEE EXPLANATION SECTION ("🤖 Why this fee?") */}
      <div className="pt-2 border-t border-blue-200 space-y-2">
        <div className="flex items-center gap-1.5">
          <span className="text-base">🤖</span>
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider font-display">
            {isMalayalam ? "എന്തുകൊണ്ടാണ് ഈ ഫീസ്?" : "Why this fee?"}
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {pricing.feeExplanations.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-white/80 border border-blue-100 font-semibold text-slate-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
