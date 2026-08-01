"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Building2,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Users,
  AlertTriangle,
  FileCheck2,
  Check,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import { AIDecisionEngineWidget } from "@/components/ui/AIDecisionEngineWidget";
import { formatCurrency } from "@/lib/utils";

export default function MunicipalDashboardPage() {
  const [stats, setStats] = useState({
    totalVendors: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    rejectedApplications: 0,
    allocatedStalls: 0,
    availableStalls: 0,
    monthlyCollectionINR: 2450000,
  });

  const [recentApps, setRecentApps] = useState<any[]>([]);

  useEffect(() => {
    async function loadAdminStats() {
      try {
        const [statsRes, aRes] = await Promise.all([
          fetch("/api/stats"),
          fetch("/api/applications"),
        ]);
        const statsData = await statsRes.json();
        const aData = await aRes.json();

        if (statsData.success && statsData.stats) {
          setStats((prev) => ({
            ...prev,
            ...statsData.stats,
          }));
        }

        if (aData.success && aData.applications) {
          setRecentApps(aData.applications.slice(0, 5));
        }

        // Fetch vendors to calculate live revenue
        const vRes = await fetch("/api/vendors");
        const vData = await vRes.json();
        if (vData.success && vData.vendors) {
          const totalRev = vData.vendors.reduce((acc: number, v: any) => acc + (v.annualFeeINR || 0), 0);
          setStats((prev) => ({ ...prev, monthlyCollectionINR: totalRev }));
        }
      } catch (e) {
        console.error("Error loading dashboard stats:", e);
      }
    }
    loadAdminStats();

    const interval = setInterval(() => {
      loadAdminStats();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      {/* Reduced Height Clean Banner Header */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs uppercase font-extrabold tracking-widest text-blue-600 mb-0.5">
            <Building2 className="w-4 h-4" />
            <span>Thiruvananthapuram Municipal Corporation</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight font-display">
            Dashboard
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Real-time municipal monitoring
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link href="/allocations">
            <Button
              variant="primary"
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl"
              leftIcon={<Sparkles className="w-4 h-4" />}
            >
              Run Allocation Match
            </Button>
          </Link>
        </div>
      </div>

      {/* DEDICATED EXECUTIVE 3-ROW AI INSIGHTS WIDGET */}
      <AIDecisionEngineWidget stats={stats} />

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Submitted Applications */}
        <Card variant="default" className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Spot Applications</CardTitle>
                <CardDescription>Live database requests submitted by vendors across TMC Wards.</CardDescription>
              </div>
              <Link href="/assessments">
                <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  View All & Approve
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Application ID</TableHead>
                  <TableHead>Vendor & Zone</TableHead>
                  <TableHead>Submission Date</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentApps.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-6 text-xs text-slate-500">
                      No applications found in the database.
                    </TableCell>
                  </TableRow>
                ) : (
                  recentApps.map((app) => (
                    <TableRow key={app.id || app.appId}>
                      <TableCell>
                        <span className="font-bold text-blue-700">{app.appId}</span>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-bold text-slate-900">{app.vendor?.name || "Vendor"}</p>
                          <p className="text-xs text-slate-500">{app.requestedZoneName}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-slate-600">{app.submittedDate}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            app.status === "APPROVED"
                              ? "bg-emerald-100 text-emerald-900"
                              : app.status === "REJECTED"
                              ? "bg-rose-100 text-rose-900"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {app.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Quick Governance Links */}
        <Card variant="blue" className="p-5 space-y-4 border-2 border-blue-200">
          <h3 className="text-base font-extrabold text-slate-900 font-display">
            Quick Municipal Governance Actions
          </h3>

          <div className="space-y-2">
            <Link href="/vendors" className="block">
              <Button variant="outline" className="w-full justify-between bg-white text-slate-900" rightIcon={<ArrowRight className="w-4 h-4" />}>
                <span>Manage Vendor Directory (CRUD)</span>
              </Button>
            </Link>

            <Link href="/assessments" className="block">
              <Button variant="outline" className="w-full justify-between bg-white text-slate-900" rightIcon={<ArrowRight className="w-4 h-4" />}>
                <span>Approve / Reject Spot Requests</span>
              </Button>
            </Link>

            <Link href="/map" className="block">
              <Button variant="outline" className="w-full justify-between bg-white text-slate-900" rightIcon={<ArrowRight className="w-4 h-4" />}>
                <span>TMC Interactive GIS Map Controls</span>
              </Button>
            </Link>

            <Link href="/allocations" className="block">
              <Button variant="outline" className="w-full justify-between bg-white text-slate-900" rightIcon={<ArrowRight className="w-4 h-4" />}>
                <span>Real-Time Spot Allocation Match</span>
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
