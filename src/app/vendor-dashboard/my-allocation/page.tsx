"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { QrCode, MapPin, Printer, Clock, AlertCircle, Sparkles } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/context/AuthContext";
import { formatCurrency } from "@/lib/utils";

export default function MyAllocationPage() {
  const { activeVendor } = useAuth();
  const [vendorData, setVendorData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadVendorAllocation() {
      try {
        const targetId = activeVendor?.id || activeVendor?.vendorId;
        if (targetId) {
          const res = await fetch(`/api/vendors/${targetId}`);
          const data = await res.json();
          if (data.success && data.vendor) {
            setVendorData(data.vendor);
          }
        }
      } catch (e) {
        console.error("Error loading vendor allocation:", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadVendorAllocation();

    const interval = setInterval(() => {
      loadVendorAllocation();
    }, 3000);

    return () => clearInterval(interval);
  }, [activeVendor]);

  const currentVendor = vendorData || activeVendor;
  const isApproved = currentVendor?.permitStatus === "valid" && Boolean(currentVendor?.allocatedSlotNumber);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
          <span>Vendor Portal</span>
          <span>/</span>
          <span>My Allocation</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display mt-0.5">
          Current Vending Spot Allocation
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Official details, physical slot boundaries, scannable QR permit pass, and operating schedules.
        </p>
      </div>

      {isLoading ? (
        <Card variant="default" className="p-8 text-center text-xs text-slate-500">
          Loading allocation status from database...
        </Card>
      ) : !isApproved ? (
        /* UNALLOCATED / PENDING APPROVAL VIEW */
        <Card variant="yellow" className="p-8 border-2 border-amber-300 space-y-5 text-center max-w-2xl mx-auto my-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <AlertCircle className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900 font-display">
              No Allocation Yet
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 max-w-lg mx-auto leading-relaxed font-medium">
              Your vending spot application is currently awaiting municipal approval by the Thiruvananthapuram Town Vending Committee. Once an administrator reviews and approves your application, your allocated stall number, zone, physical boundaries, QR pass, and operating schedule will appear here automatically.
            </p>
          </div>

          <div className="pt-3 flex items-center justify-center gap-3">
            <Link href="/vendor-dashboard">
              <Button variant="primary" leftIcon={<Sparkles className="w-4 h-4 text-amber-300" />}>
                View Application Status
              </Button>
            </Link>
            <Link href="/vendor-dashboard/find-location">
              <Button variant="outline" className="bg-white text-slate-900">
                Explore Vending Zones
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        /* APPROVED ALLOCATION VIEW */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card variant="blue" className="md:col-span-2 space-y-6 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-blue-200">
              <div>
                <span className="text-xs font-extrabold text-blue-700 uppercase tracking-wider">
                  Assigned Location
                </span>
                <h2 className="text-2xl font-black text-slate-900 font-display mt-0.5">
                  {currentVendor.allocatedZoneName || "Chalai Bazaar Heritage Vending Corridor"}
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Slot ID: <strong className="text-slate-900 font-mono text-sm">{currentVendor.allocatedSlotNumber}</strong>
                </p>
              </div>
              <Badge variant="zone_4">Active & Approved</Badge>
            </div>

            {/* Slot Specifications Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-white rounded-xl border border-blue-200 space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Slot Dimension</p>
                <p className="text-base font-bold text-slate-900">3.0m x 2.0m Standard Pod</p>
                <p className="text-xs text-slate-500">Demarcated yellow line border</p>
              </div>

              <div className="p-4 bg-white rounded-xl border border-blue-200 space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Permitted Timings</p>
                <p className="text-base font-bold text-slate-900">06:00 AM - 09:00 PM</p>
                <p className="text-xs text-slate-500">Daily operational window</p>
              </div>

              <div className="p-4 bg-white rounded-xl border border-blue-200 space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Allowed Category</p>
                <p className="text-base font-bold text-slate-900">{currentVendor.businessCategory}</p>
                <p className="text-xs text-slate-500">Strict hygiene compliance required</p>
              </div>

              <div className="p-4 bg-white rounded-xl border border-blue-200 space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Annual License Fee</p>
                <p className="text-base font-bold text-slate-900">{formatCurrency(currentVendor.annualFeeINR || 1800)}</p>
                <p className="text-xs text-slate-500">Paid to TMC Treasury</p>
              </div>
            </div>
          </Card>

          {/* QR Permit Card */}
          <Card variant="yellow" className="p-6 text-center space-y-4">
            <div className="w-40 h-40 mx-auto bg-slate-900 rounded-2xl flex flex-col items-center justify-center p-3 text-white shadow-md border-4 border-amber-400">
              <QrCode className="w-28 h-28 text-white" />
              <p className="text-[9px] font-mono mt-1 text-amber-300">{currentVendor.qrCodeId}</p>
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">{currentVendor.name}</h3>
              <p className="text-xs font-mono font-bold text-blue-700 break-all">Permit #: {currentVendor.permitNumber}</p>
            </div>

            <Button
              variant="primary"
              size="sm"
              className="w-full"
              leftIcon={<Printer className="w-4 h-4" />}
              onClick={() => window.print()}
            >
              Print Verification Pass
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}
