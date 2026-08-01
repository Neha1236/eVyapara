"use client";

import React, { useState, useRef, useEffect } from "react";
import { Globe, ChevronDown, Check } from "lucide-react";
import { useLanguage } from "@/lib/context/LanguageContext";

export interface LanguageSelectorProps {
  /**
   * Display mode:
   * - "inline": Renders `Language: English | മലയാളം`
   * - "dropdown": Renders `Language ▼` dropdown menu
   * - "auto": Responsive (inline on desktop/tablet, dropdown on mobile)
   */
  variant?: "inline" | "dropdown" | "auto";
  className?: string;
}

export function LanguageSelector({ variant = "auto", className = "" }: LanguageSelectorProps) {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (lang: "en" | "ml") => {
    setLanguage(lang);
    setIsOpen(false);
  };

  // Render Inline Segmented Control (`Language: English | മലയാളം`)
  const renderInline = () => (
    <div
      className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 shadow-2xs ${className}`}
      role="group"
      aria-label="Language selection"
    >
      <div className="flex items-center gap-1 font-semibold text-slate-600 mr-0.5 select-none shrink-0">
        <Globe className="w-3.5 h-3.5 text-blue-600" />
        <span className="hidden sm:inline">Language:</span>
        <span className="sm:hidden font-medium">ഭാഷ:</span>
      </div>

      <button
        type="button"
        onClick={() => handleSelect("en")}
        aria-pressed={language === "en"}
        className={`px-2 py-0.5 rounded-md text-xs transition-all duration-150 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium ${
          language === "en"
            ? "bg-blue-600 text-white font-bold shadow-2xs"
            : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
        }`}
      >
        English
      </button>

      <span className="text-slate-300 font-light select-none">|</span>

      <button
        type="button"
        onClick={() => handleSelect("ml")}
        aria-pressed={language === "ml"}
        className={`px-2 py-0.5 rounded-md text-xs transition-all duration-150 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium ${
          language === "ml"
            ? "bg-blue-600 text-white font-bold shadow-2xs"
            : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
        }`}
      >
        മലയാളം
      </button>
    </div>
  );

  // Render Dropdown Control (`Language ▼`)
  const renderDropdown = () => (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="Select language"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
      >
        <Globe className="w-3.5 h-3.5 text-blue-600" />
        <span>Language</span>
        <span className="text-slate-400 font-normal">
          ({language === "en" ? "English" : "മലയാളം"})
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1 w-40 rounded-xl bg-white border border-slate-200 shadow-lg p-1 z-50 animate-in fade-in-50 zoom-in-95">
          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 mb-1">
            Select Language / ഭാഷ
          </div>
          <button
            type="button"
            onClick={() => handleSelect("en")}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg transition-colors font-medium ${
              language === "en"
                ? "bg-blue-50 text-blue-700 font-bold"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            <span>English</span>
            {language === "en" && <Check className="w-3.5 h-3.5 text-blue-600" />}
          </button>
          <button
            type="button"
            onClick={() => handleSelect("ml")}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg transition-colors font-medium ${
              language === "ml"
                ? "bg-blue-50 text-blue-700 font-bold"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            <span>മലയാളം</span>
            {language === "ml" && <Check className="w-3.5 h-3.5 text-blue-600" />}
          </button>
        </div>
      )}
    </div>
  );

  if (variant === "inline") {
    return renderInline();
  }

  if (variant === "dropdown") {
    return renderDropdown();
  }

  // "auto": Inline on sm+ screens, Dropdown on small mobile screens
  return (
    <div className={className}>
      <div className="hidden sm:block">{renderInline()}</div>
      <div className="sm:hidden">{renderDropdown()}</div>
    </div>
  );
}
