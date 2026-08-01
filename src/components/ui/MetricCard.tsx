import React from "react";
import { Card } from "./Card";
import { cn } from "@/lib/utils";

export interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  icon?: React.ReactNode;
  variant?: "default" | "zone_1" | "zone_2" | "zone_3" | "zone_4";
}

export function MetricCard({
  title,
  value,
  subtitle,
  trend,
  icon,
  variant = "default",
}: MetricCardProps) {
  const variantStyles = {
    default: "border-slate-200 bg-white",
    zone_1: "border-rose-200 bg-rose-50/50",
    zone_2: "border-amber-300 bg-amber-50/50",
    zone_3: "border-sky-200 bg-sky-50/50",
    zone_4: "border-emerald-200 bg-emerald-50/50",
  };

  return (
    <Card className={cn("relative overflow-hidden transition-all duration-150 hover:shadow-md", variantStyles[variant])}>
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 font-display">{value}</p>
        </div>

        {icon && (
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-200 shadow-xs">
            {icon}
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 flex items-center justify-between text-xs border-t border-slate-100 pt-2.5">
          {subtitle && <span className="text-slate-500 font-medium">{subtitle}</span>}
          {trend && (
            <span
              className={cn(
                "font-bold px-2 py-0.5 rounded-full border text-xs",
                trend.isPositive
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-rose-50 text-rose-800 border-rose-200"
              )}
            >
              {trend.value}
            </span>
          )}
        </div>
      )}
    </Card>
  );
}
