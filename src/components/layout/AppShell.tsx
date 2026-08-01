"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { useAuth } from "@/lib/context/AuthContext";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { role, user } = useAuth();

  useEffect(() => {
    const isPublicRoute = pathname === "/login" || pathname === "/";

    if (!isPublicRoute) {
      if (role === "guest" || !user) {
        router.replace("/login");
        return;
      }

      // Vendor role trying to access municipal pages
      if (role === "vendor" && !pathname.startsWith("/vendor-dashboard")) {
        router.replace("/vendor-dashboard");
        return;
      }

      // Municipal Admin role trying to access vendor pages
      if (role === "municipal" && pathname.startsWith("/vendor-dashboard")) {
        router.replace("/dashboard");
        return;
      }
    }
  }, [role, user, pathname, router]);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 w-full">
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Header onMobileMenuToggle={() => setMobileOpen((prev) => !prev)} />
        <main className="flex-1 p-4 sm:p-6 md:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
