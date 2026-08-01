"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Search, ShieldCheck, Menu, MapPin, LogOut } from "lucide-react";
import { Button } from "../ui/Button";
import { LanguageSelector } from "../ui/LanguageSelector";
import { EVyaparaLogo } from "../ui/EVyaparaLogo";
import { useAuth } from "@/lib/context/AuthContext";
import { useLanguage } from "@/lib/context/LanguageContext";

export interface HeaderProps {
  onMobileMenuToggle?: () => void;
}

export function Header({ onMobileMenuToggle }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { role, logout } = useAuth();
  const { t } = useLanguage();

  // If user is on landing page / login page, render clean public header
  const isLoginPage = pathname === "/login" || (pathname === "/" && role === "guest");

  if (isLoginPage) {
    return (
      <header className="h-16 shrink-0 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between z-20 sticky top-0 shadow-xs">
        <Link href="/" className="hover:opacity-95 transition-opacity">
          <EVyaparaLogo size="xs" subtitle={t("portal.title")} />
        </Link>

        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="hidden md:flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-xs font-bold">
            <MapPin className="w-3.5 h-3.5 text-blue-600" />
            <span>{t("portal.tag")}</span>
          </div>

          {/* Top-Right Language Selector */}
          <LanguageSelector variant="auto" />

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              router.push("/dashboard");
            }}
          >
            {t("action.dashboard")}
          </Button>
        </div>
      </header>
    );
  }

  return (
    <header className="h-16 shrink-0 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between z-20 sticky top-0 shadow-xs">
      <div className="flex items-center space-x-3">
        {/* Mobile menu toggle button */}
        <button
          onClick={onMobileMenuToggle}
          className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Mobile Logo when Sidebar is hidden on small screens */}
        <div className="md:hidden">
          <EVyaparaLogo size="xs" />
        </div>

        {/* Search Bar */}
        <div className="relative w-36 sm:w-64 md:w-80 lg:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={t("action.search")}
            className="civic-input pl-10 pr-4 py-1.5 rounded-xl text-xs w-full focus:outline-none"
          />
        </div>
      </div>

      {/* Right Header Status & Actions */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Top-Right Language Selector */}
        <LanguageSelector variant="auto" />

        <div className="hidden lg:flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-xs font-bold">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
          <span>{role === "vendor" ? t("vendor.mode") : t("admin.mode")}</span>
        </div>

        <button
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors relative"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 rounded-full bg-blue-600 absolute top-2 right-2" />
        </button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            logout();
            router.push("/login");
          }}
          leftIcon={<LogOut className="w-3.5 h-3.5 text-slate-500" />}
        >
          <span className="hidden sm:inline">{t("action.logout")}</span>
        </Button>
      </div>
    </header>
  );
}
