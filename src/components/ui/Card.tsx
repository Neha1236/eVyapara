import React, { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "glass" | "solid" | "glow" | "blue" | "yellow";
}

export function Card({ className, variant = "default", ...props }: CardProps) {
  const variants = {
    default: "bg-white rounded-2xl p-5 border border-slate-200 shadow-xs",
    glass: "bg-white rounded-2xl p-5 border border-slate-200 shadow-xs",
    solid: "bg-slate-50 rounded-2xl p-5 border border-slate-200 shadow-xs",
    glow: "bg-blue-50/50 rounded-2xl p-5 border border-blue-200 shadow-sm",
    blue: "bg-sky-50/70 rounded-2xl p-5 border border-sky-200 shadow-xs",
    yellow: "bg-amber-50/60 rounded-2xl p-5 border border-amber-300 shadow-xs",
  };

  return <div className={cn(variants[variant], className)} {...props} />;
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col space-y-1 pb-3 border-b border-slate-100 mb-3", className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-base font-bold tracking-tight text-slate-900 font-display", className)} {...props} />;
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-xs text-slate-500 leading-relaxed", className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("space-y-3", className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex items-center justify-between pt-3 border-t border-slate-100 mt-3", className)} {...props} />;
}
