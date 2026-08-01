"use client";

import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/lib/context/AuthContext";

interface ApplicationRecord {
  id: string;
  appId: string;
  requestedZoneName: string;
  wardName: string;
  submittedDate: string;
  status: string;
  assignedSlot?: string;
}

export default function VendorApplicationsPage() {
  const { activeVendor } = useAuth();
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadVendorApplications() {
      try {
        const targetId = activeVendor?.id || activeVendor?.vendorId;
        const res = await fetch("/api/applications");
        const data = await res.json();

        if (data.success && data.applications) {
          const userApps = data.applications.filter(
            (a: any) =>
              a.vendorId === activeVendor?.vendorId ||
              a.vendorId === activeVendor?.id ||
              a.vendor?.id === activeVendor?.id ||
              a.vendor?.vendorId === activeVendor?.vendorId
          );
          setApplications(userApps);
        }
      } catch (e) {
        console.error("Error fetching applications:", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadVendorApplications();

    const interval = setInterval(() => {
      loadVendorApplications();
    }, 3000);

    return () => clearInterval(interval);
  }, [activeVendor]);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
          <span>Vendor Portal</span>
          <span>/</span>
          <span>Application Status</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display mt-0.5">
          Vending Slot & Permit Applications
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Track the real-time status of your municipal spot allocation requests with Thiruvananthapuram Municipal Corporation.
        </p>
      </div>

      <Card variant="default">
        <CardHeader>
          <CardTitle>Submitted Spot Applications ({applications.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Application ID</TableHead>
                <TableHead>Requested Zone & Ward</TableHead>
                <TableHead>Date Submitted</TableHead>
                <TableHead>Current Status</TableHead>
                <TableHead>Assigned Slot</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-xs text-slate-500">
                    Loading applications from database...
                  </TableCell>
                </TableRow>
              ) : applications.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-xs text-slate-500">
                    No applications submitted yet.
                  </TableCell>
                </TableRow>
              ) : (
                applications.map((app) => (
                  <TableRow key={app.id || app.appId}>
                    <TableCell>
                      <span className="font-bold text-blue-700">{app.appId}</span>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-bold text-slate-900">{app.requestedZoneName}</p>
                        <p className="text-xs text-slate-500">{app.wardName}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-slate-600">{app.submittedDate}</span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          app.status === "APPROVED"
                            ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                            : app.status === "REJECTED"
                            ? "bg-rose-100 text-rose-900 border border-rose-300"
                            : app.status === "REQUEST_CHANGES"
                            ? "bg-purple-100 text-purple-900 border border-purple-300"
                            : "bg-amber-100 text-amber-900 border border-amber-300"
                        }`}
                      >
                        {app.status === "APPROVED"
                          ? "Approved & Issued"
                          : app.status === "REJECTED"
                          ? "Rejected"
                          : app.status === "REQUEST_CHANGES"
                          ? "Changes Requested"
                          : "Pending Municipal Review"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-xs font-bold text-slate-900">
                        {app.assignedSlot || "Unassigned"}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
