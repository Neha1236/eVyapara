import React, { HTMLAttributes } from "react";
import { RiskZone, VendorStatus } from "@/types";
import { cn } from "@/lib/utils";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "zone_1" | "zone_2" | "zone_3" | "zone_4" | "status" | "highlight";
  status?: VendorStatus;
  zone?: RiskZone;
}

export function Badge({
  className,
  variant = "default",
  status,
  zone,
  children,
  ...props
}: BadgeProps) {
  let badgeStyles = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide border transition-colors";

  if (zone || variant.startsWith("zone_")) {
    const activeZone = zone || (variant as RiskZone);
    switch (activeZone) {
      case "zone_1":
        badgeStyles = cn(
          badgeStyles,
          "bg-rose-50 text-rose-800 border-rose-300 shadow-xs"
        );
        children = children || "Zone 1 • Critical Risk";
        break;
      case "zone_2":
        badgeStyles = cn(
          badgeStyles,
          "bg-amber-50 text-amber-900 border-amber-300 shadow-xs"
        );
        children = children || "Zone 2 • High Risk";
        break;
      case "zone_3":
        badgeStyles = cn(
          badgeStyles,
          "bg-sky-50 text-sky-900 border-sky-300 shadow-xs"
        );
        children = children || "Zone 3 • Moderate Risk";
        break;
      case "zone_4":
        badgeStyles = cn(
          badgeStyles,
          "bg-emerald-50 text-emerald-900 border-emerald-300 shadow-xs"
        );
        children = children || "Zone 4 • Low Risk";
        break;
    }
  } else if (status) {
    switch (status) {
      case "active":
        badgeStyles = cn(badgeStyles, "bg-emerald-50 text-emerald-800 border-emerald-200");
        children = children || "Active";
        break;
      case "onboarding":
        badgeStyles = cn(badgeStyles, "bg-blue-50 text-blue-800 border-blue-200");
        children = children || "Onboarding";
        break;
      case "under_review":
        badgeStyles = cn(badgeStyles, "bg-amber-50 text-amber-900 border-amber-300");
        children = children || "Under Review";
        break;
      case "high_risk":
        badgeStyles = cn(badgeStyles, "bg-rose-50 text-rose-800 border-rose-300");
        children = children || "High Risk";
        break;
      case "offboarded":
        badgeStyles = cn(badgeStyles, "bg-slate-100 text-slate-700 border-slate-300");
        children = children || "Offboarded";
        break;
    }
  } else if (variant === "highlight") {
    badgeStyles = cn(badgeStyles, "bg-amber-100 text-amber-900 border-amber-300 font-extrabold");
  } else {
    badgeStyles = cn(badgeStyles, "bg-slate-100 text-slate-700 border-slate-200");
  }

  return (
    <span className={cn(badgeStyles, className)} {...props}>
      {children}
    </span>
  );
}
