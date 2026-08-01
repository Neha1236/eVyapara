"use client";

import React from "react";

export interface EVyaparaLogoProps {
  /** Size variant for image logo */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Show the graphic logo image from official branding */
  showImage?: boolean;
  /** Show the stylized text wordmark e-V-yapara */
  showWordmark?: boolean;
  /** Subtitle / Tagline below logo */
  subtitle?: string;
  /** Extra CSS classes */
  className?: string;
}

export function EVyaparaWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-black tracking-tight font-display inline-block select-none ${className}`}>
      <span className="text-[#1b4e8b]">e</span>
      <span className="text-[#f5a623]">V</span>
      <span className="text-[#1b4e8b]">yapara</span>
    </span>
  );
}

export function EVyaparaLogo({
  size = "md",
  showImage = true,
  showWordmark = true,
  subtitle = "Thiruvananthapuram Municipal Corporation",
  className = "",
}: EVyaparaLogoProps) {
  // Scaled logo dimensions by ~10-15% for optimal government portal aesthetics
  const imageSizeClasses = {
    xs: "h-8 w-auto",
    sm: "h-9 w-auto",
    md: "h-11 w-auto",
    lg: "h-15 w-auto",
    xl: "h-22 w-auto",
  };

  const textSizeClasses = {
    xs: "text-base sm:text-lg",
    sm: "text-lg sm:text-xl",
    md: "text-xl sm:text-2xl",
    lg: "text-3xl",
    xl: "text-4xl sm:text-5xl",
  };

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {showImage && (
        <img
          src="/evyapara-logo.png"
          alt="eVyapara Official Logo"
          className={`${imageSizeClasses[size]} object-contain shrink-0 drop-shadow-2xs transition-all`}
        />
      )}
      {(showWordmark || subtitle) && (
        <div className="flex flex-col justify-center min-w-0">
          {showWordmark && (
            <EVyaparaWordmark className={textSizeClasses[size]} />
          )}
          {subtitle && (
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight leading-tight block truncate mt-0.5">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
