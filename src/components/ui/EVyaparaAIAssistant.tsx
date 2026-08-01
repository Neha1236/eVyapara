"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Building2,
  MapPin,
  Clock,
  Zap,
  Info,
  Check,
  Edit3,
  XCircle,
  RefreshCw,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/lib/context/LanguageContext";

export interface EVyaparaAIAssistantProps {
  mode?: "vendor" | "officer" | "insights";
  businessCategory?: string;
  preferredWard?: string;
  stallSize?: string;
  operatingHours?: string;
  vendorId?: string;
  requestedZoneId?: string;
  onApplyRecommendation?: (rec: {
    zoneId: string;
    zoneName: string;
    wardName: string;
    slot: string;
    category: string;
    size: string;
  }) => void;
  onOfficerDecision?: (action: "accept" | "modify" | "override", details?: any) => void;
  className?: string;
}

export function EVyaparaAIAssistant({
  mode = "vendor",
  businessCategory = "Fresh Vegetables & Organic Produce",
  preferredWard = "Chalai",
  stallSize = "6x4 ft Standard Pod",
  operatingHours = "06:00 AM - 09:00 PM",
  vendorId,
  requestedZoneId,
  onApplyRecommendation,
  onOfficerDecision,
  className = "",
}: EVyaparaAIAssistantProps) {
  const { language } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [applied, setApplied] = useState(false);
  const [overrideRemarks, setOverrideRemarks] = useState("");
  const [showOverrideInput, setShowOverrideInput] = useState(false);

  const fetchAIRecommendation = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: mode === "officer" ? "officer_recommendation" : "vendor_recommendation",
          businessCategory,
          preferredWard,
          stallSize,
          operatingHours,
          vendorId,
          requestedZoneId,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setData(json.recommendation);
      } else {
        setError("Unable to compute AI recommendation.");
      }
    } catch (err: any) {
      setError("AI Service temporarily unavailable.");
    } finally {
      // Simulate fast 1.2s AI inference animation
      setTimeout(() => {
        setLoading(false);
      }, 1200);
    }
  };

  useEffect(() => {
    fetchAIRecommendation();
  }, [businessCategory, preferredWard, mode]);

  const isMalayalam = language === "ml";

  if (loading) {
    return (
      <Card variant="blue" className={`p-6 border-2 border-blue-300 relative overflow-hidden ${className}`}>
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center animate-pulse">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-slate-900">
                {isMalayalam ? "ഇവ്യാപാര AI അസിസ്റ്റന്റ്" : "eVyapara AI Assistant"}
              </h3>
              <Badge variant="highlight" className="bg-blue-600 text-white text-[10px]">
                Powered by Gemini AI
              </Badge>
            </div>
            <p className="text-xs text-slate-600 font-medium">
              {isMalayalam ? "തത്സമയ മേഖലയും സ്ഥലവും കണക്കാക്കുന്നു..." : "Analyzing footfall, density, and ward capacity..."}
            </p>
          </div>
        </div>

        {/* Shimmer Loading Skeleton */}
        <div className="space-y-3">
          <div className="h-12 bg-blue-100/60 rounded-xl animate-pulse" />
          <div className="h-20 bg-blue-50 rounded-xl animate-pulse" />
          <div className="h-8 bg-blue-100/40 rounded-lg animate-pulse w-3/4" />
        </div>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card variant="default" className={`p-5 border border-slate-200 ${className}`}>
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500">{error || "AI Assistant Offline"}</p>
          <Button variant="outline" size="sm" onClick={fetchAIRecommendation}>
            <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry AI
          </Button>
        </div>
      </Card>
    );
  }

  // VENDOR MODE UI
  if (mode === "vendor") {
    return (
      <Card variant="blue" className={`p-6 border-2 border-blue-400 bg-gradient-to-br from-blue-50/80 via-indigo-50/40 to-white shadow-sm space-y-4 ${className}`}>
        {/* Header Badge */}
        <div className="flex items-center justify-between border-b border-blue-200 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-slate-900 font-display">
                  {isMalayalam ? "ഇവ്യാപാര AI നിർദ്ദേശം" : "eVyapara AI Recommendation"}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-blue-600 text-white shadow-xs">
                  ✨ Gemini AI
                </span>
              </div>
              <p className="text-[11px] text-slate-600 font-medium">
                {isMalayalam
                  ? "മികച്ച വിൽപ്പനയും അംഗീകാരവും ഉറപ്പാക്കുന്ന സ്ഥലം"
                  : "Smart location matching for maximum sales & instant permit approval"}
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-bold text-slate-500 block">
              {isMalayalam ? "വിശ്വാസ്യത സ്കോർ" : "Confidence Score"}
            </span>
            <span className="text-base font-black text-blue-700 font-mono">
              {data.confidenceScore}
            </span>
          </div>
        </div>

        {/* Main Recommendation Banner Card */}
        <div className="p-4 rounded-xl bg-white border border-blue-200 shadow-xs space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {isMalayalam ? "ഉയർന്ന മുൻഗണന" : data.recommendationLevel}
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {isMalayalam ? "സാധ്യത:" : "Approval Likelihood:"}{" "}
                  <strong className="text-emerald-700">{data.approvalLikelihood}</strong>
                </span>
              </div>

              <h4 className="text-base font-extrabold text-slate-900 font-display pt-1">
                {data.bestZoneName}
              </h4>
              <p className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                <span>{data.bestWardName}</span>
                <span>•</span>
                <span className="font-mono text-blue-700 font-bold">{data.recommendedSlot}</span>
              </p>
            </div>

            <Button
              variant="primary"
              size="sm"
              className={`shrink-0 font-extrabold shadow-xs transition-all ${
                applied
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "bg-blue-600 hover:bg-blue-700 text-white"
              }`}
              onClick={() => {
                setApplied(true);
                if (onApplyRecommendation) {
                  onApplyRecommendation({
                    zoneId: data.bestZoneId,
                    zoneName: data.bestZoneName,
                    wardName: data.bestWardName,
                    slot: data.recommendedSlot,
                    category: data.recommendedCategory,
                    size: data.recommendedStallSize,
                  });
                }
              }}
            >
              {applied ? (
                <>
                  <Check className="w-4 h-4 mr-1" />
                  {isMalayalam ? "ഫോമിൽ ചേർത്തു" : "Recommendation Applied"}
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-1" />
                  {isMalayalam ? "AI നിർദ്ദേശം ഉപയോഗിക്കുക" : "Use AI Recommendation"}
                </>
              )}
            </Button>
          </div>

          {/* Reasoning Bullet Points */}
          <div className="pt-2 border-t border-slate-100 space-y-1.5">
            <p className="text-[11px] font-extrabold text-slate-700 uppercase tracking-tight">
              {isMalayalam ? "നിർദ്ദേശത്തിനുള്ള കാരണങ്ങൾ:" : "AI Reasoning & Benefits:"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {data.reasoning?.map((reason: string, idx: number) => (
                <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{reason}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Fallback Alternatives */}
        {data.alternatives && data.alternatives.length > 0 && (
          <div className="pt-1 space-y-2">
            <p className="text-xs font-extrabold text-slate-700">
              {isMalayalam ? "അടുത്തുള്ള മറ്റ് മേഖലകൾ:" : "Alternative Nearby Zones:"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {data.alternatives.map((alt: any) => (
                <div
                  key={alt.zoneId}
                  className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between text-xs hover:border-blue-300 transition-colors cursor-pointer"
                  onClick={() => {
                    if (onApplyRecommendation) {
                      onApplyRecommendation({
                        zoneId: alt.zoneId,
                        zoneName: alt.zoneName,
                        wardName: alt.wardName,
                        slot: "Slot #A-02",
                        category: data.recommendedCategory,
                        size: data.recommendedStallSize,
                      });
                      setApplied(true);
                    }
                  }}
                >
                  <div>
                    <p className="font-bold text-slate-900 truncate">{alt.zoneName}</p>
                    <p className="text-[10px] text-slate-500">{alt.wardName}</p>
                  </div>
                  <span className="font-mono font-bold text-blue-700 shrink-0">{alt.score}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    );
  }

  // MUNICIPAL OFFICER REVIEW MODE UI
  return (
    <Card variant="blue" className={`p-5 border-2 border-blue-300 bg-gradient-to-br from-blue-50/80 via-indigo-50/40 to-white text-slate-900 shadow-sm space-y-4 ${className}`}>
      {/* Officer AI Header */}
      <div className="flex items-center justify-between border-b border-blue-200 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
            🤖
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-slate-900 font-display">
                {isMalayalam ? "ഓഫീസർ AI അലോക്കേഷൻ പാനൽ" : "AI Allocation Panel"}
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-blue-600 text-white">
                🤖 AI Powered
              </span>
            </div>
            <p className="text-[11px] text-slate-600 font-medium">
              {isMalayalam ? "അപേക്ഷാ അവലോകനത്തിൽ ഉദ്യോഗസ്ഥരെ സഹായിക്കുന്നു" : "Assisting Town Vending Committee decision workflow"}
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] font-bold text-slate-500 uppercase block">
            {isMalayalam ? "അംഗീകാര ശുപാർശ" : "Approval Rec."}
          </span>
          <span className="text-xs font-black text-emerald-700 font-mono">
            {data.approvalRecommendation}
          </span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-2.5 rounded-xl bg-white border border-blue-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 block">{isMalayalam ? "അലോക്കേഷൻ സ്കോർ" : "Allocation Score"}</span>
          <span className="text-lg font-black text-blue-700 font-mono">{data.allocationScore}/100</span>
        </div>
        <div className="p-2.5 rounded-xl bg-white border border-blue-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 block">{isMalayalam ? "റിസ്ക് ലെവൽ" : "Risk Level"}</span>
          <span className="text-sm font-black text-emerald-700 font-mono">{data.riskLevel} Risk</span>
        </div>
        <div className="p-2.5 rounded-xl bg-white border border-blue-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 block">{isMalayalam ? "തിരക്ക് പ്രവചനം" : "Congestion Prediction"}</span>
          <span className="text-xs font-bold text-slate-900 truncate block">{data.congestionPrediction}</span>
        </div>
        <div className="p-2.5 rounded-xl bg-white border border-blue-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 block">{isMalayalam ? "നീതിയുക്തത സ്കോർ" : "Fairness Score"}</span>
          <span className="text-lg font-black text-amber-700 font-mono">{data.fairnessScore}%</span>
        </div>
      </div>

      {/* Recommended Slot Info */}
      <div className="p-3 rounded-xl bg-white border border-blue-200 flex items-center justify-between text-xs shadow-xs">
        <div>
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-extrabold block">
            {isMalayalam ? "ശുപാർശ ചെയ്ത സ്ഥലം & വാർഡ്" : "Recommended Slot & Ward"}
          </span>
          <p className="font-bold text-slate-900 mt-0.5">
            {data.bestZoneName} • <span className="text-blue-700 font-mono font-bold">{data.recommendedSlot}</span>
          </p>
        </div>
        <span className="px-2 py-1 rounded bg-emerald-100 text-emerald-900 text-[11px] font-mono font-extrabold border border-emerald-300">
          {data.approvalLikelihood} Match
        </span>
      </div>

      {/* Reasoning List */}
      <div className="space-y-1">
        <p className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">
          {isMalayalam ? "തീരുമാനത്തിനുള്ള AI കാരണങ്ങൾ:" : "AI Analytical Reasoning:"}
        </p>
        {data.reasoning?.map((r: string, idx: number) => (
          <p key={idx} className="text-xs text-slate-700 font-medium flex items-start gap-1.5">
            <span className="text-blue-600 font-bold">•</span>
            <span>{r}</span>
          </p>
        ))}
      </div>

      {/* Interactive Actions */}
      <div className="pt-2 border-t border-blue-200 space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="primary"
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold shadow-xs"
            onClick={() => onOfficerDecision && onOfficerDecision("accept", data)}
          >
            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
            {isMalayalam ? "AI നിർദ്ദേശം അംഗീകരിക്കുക" : "Accept AI Recommendation"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 font-bold"
            onClick={() => onOfficerDecision && onOfficerDecision("modify", data)}
          >
            <Edit3 className="w-3.5 h-3.5 mr-1" />
            {isMalayalam ? "മാറ്റം വരുത്തുക" : "Modify Recommendation"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 font-bold"
            onClick={() => setShowOverrideInput(!showOverrideInput)}
          >
            <XCircle className="w-3.5 h-3.5 mr-1" />
            {isMalayalam ? "നിരസിക്കുക / മാറ്റുക" : "Override AI"}
          </Button>
        </div>

        {showOverrideInput && (
          <div className="pt-2 space-y-2">
            <textarea
              placeholder={isMalayalam ? "നിരസിക്കുന്നതിനുള്ള കാരണം നൽകുക..." : "Enter mandatory officer remarks for overriding AI recommendation..."}
              className="w-full text-xs p-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none"
              rows={2}
              value={overrideRemarks}
              onChange={(e) => setOverrideRemarks(e.target.value)}
            />
            <Button
              variant="primary"
              size="sm"
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
              onClick={() => {
                if (onOfficerDecision) {
                  onOfficerDecision("override", { remarks: overrideRemarks });
                }
                setShowOverrideInput(false);
              }}
            >
              Submit Officer Override
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
