"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Sparkles,
  Map,
  BarChart3,
  FileCheck2,
  FileText,
  Sliders,
  LogOut,
  X,
  MapPin,
  MessageSquareWarning,
  CreditCard,
  Bell,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/lib/context/AuthContext";
import { useLanguage } from "@/lib/context/LanguageContext";
import { EVyaparaLogo } from "../ui/EVyaparaLogo";
import { LanguageSelector } from "../ui/LanguageSelector";

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({ mobileOpen = false, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { role, activeVendor, user, loginAsMunicipal, loginAsVendor, logout } = useAuth();
  const { t } = useLanguage();

  // If user is on landing page or guest role, hide standard sidebar
  if (pathname === "/login" || (pathname === "/" && role === "guest")) {
    return null;
  }

  // Municipal Navigation Menu
  const municipalNavigation = [
    { key: "nav.executiveDashboard", href: "/dashboard", icon: LayoutDashboard },
    { key: "nav.vendorDirectory", href: "/vendors", icon: Building2 },
    { key: "nav.realTimeAllocation", href: "/allocations", icon: Sparkles },
    { key: "nav.complaintManagement", href: "/complaints", icon: MessageSquareWarning },
    { key: "nav.tmcInteractiveMap", href: "/map", icon: Map },
    { key: "nav.zoneAnalytics", href: "/analytics", icon: BarChart3 },
    { key: "nav.riskAssessments", href: "/assessments", icon: FileCheck2 },
    { key: "nav.contractPipeline", href: "/contracts", icon: FileText },
    { key: "nav.scoringRulesConfig", href: "/settings", icon: Sliders },
  ];

  // Vendor Navigation Menu
  const vendorNavigation = [
    { key: "nav.vendorDashboard", href: "/vendor-dashboard", icon: LayoutDashboard },
    { key: "nav.myAllocation", href: "/vendor-dashboard/my-allocation", icon: MapPin },
    { key: "nav.findBestLocation", href: "/vendor-dashboard/find-location", icon: Sparkles },
    { key: "nav.applicationStatus", href: "/vendor-dashboard/applications", icon: FileCheck2 },
    { key: "nav.complaintsGrievances", href: "/vendor-dashboard/complaints", icon: MessageSquareWarning },
    { key: "nav.paymentsReceipts", href: "/vendor-dashboard/payments", icon: CreditCard },
    { key: "nav.notifications", href: "/vendor-dashboard/notifications", icon: Bell },
  ];

  const currentNav = role === "vendor" ? vendorNavigation : municipalNavigation;

  const content = (
    <div className="h-full flex flex-col justify-between p-4 bg-white border-r border-slate-200 shadow-xs">
      <div className="space-y-5">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-1 py-1.5 border-b border-slate-100 pb-3">
          <Link href="/" className="hover:opacity-95 transition-opacity">
            <EVyaparaLogo size="xs" subtitle={t("portal.title")} />
          </Link>

          {onMobileClose && (
            <button
              onClick={onMobileClose}
              className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {currentNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            const translatedName = t(item.key);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onMobileClose}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                <span className="truncate">{translatedName}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Role Card & Language Controls */}
      <div className="pt-4 border-t border-slate-200 space-y-3">
        <div className="px-1">
          <LanguageSelector variant="auto" className="w-full" />
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
              {role === "vendor" ? "eV" : "MC"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">
                {role === "vendor" ? (activeVendor?.name || user?.name || t("sidebar.roleVendor")) : t("sidebar.roleMunicipal")}
              </p>
              <p className="text-[10px] text-slate-500 truncate">
                {role === "vendor"
                  ? `${t("vendor.tmcVendorId")}: ${
                      activeVendor?.vendorId && activeVendor.vendorId !== "Pending Assignment"
                        ? activeVendor.vendorId
                        : t("sidebar.pendingAssignment")
                    }`
                  : t("sidebar.roleMunicipal")}
              </p>
            </div>
          </div>

          <div className="flex gap-1.5 pt-1">
            <button
              onClick={() => {
                if (role === "vendor") {
                  loginAsMunicipal();
                  router.push("/dashboard");
                } else {
                  loginAsVendor();
                  router.push("/vendor-dashboard");
                }
              }}
              className="flex-1 text-[10px] font-bold text-blue-700 hover:bg-blue-50 py-1 rounded border border-blue-200 flex items-center justify-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              {t("sidebar.switchRole")}
            </button>
          </div>
        </div>

        <button
          onClick={() => {
            logout();
            router.push("/login");
          }}
          className="flex items-center space-x-3 w-full px-3 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut className="w-4 h-4 text-slate-400 shrink-0" />
          <span>{t("action.logout")}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 shrink-0 h-screen sticky top-0 z-30">
        {content}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={onMobileClose} />
          <div className="relative w-64 max-w-xs h-full z-10">{content}</div>
        </div>
      )}
    </>
  );
}
