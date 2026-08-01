"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  CheckCircle2,
  Clock,
  Zap,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  QrCode,
  MapPin,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import { formatCurrency } from "@/lib/utils";

const STAGES = [
  "Draft",
  "Submitted",
  "Verification",
  "Committee Review",
  "Approved",
  "Payment Pending",
  "Payment Complete",
  "Permit Generated",
  "Allocated",
];

interface ApplicationPipelineItem {
  id: string;
  appId: string;
  vendorId: string;
  vendor?: {
    name: string;
    vendorId: string;
    permitStatus: string;
    permitNumber: string | null;
    allocatedSlotNumber: string | null;
  };
  requestedZoneName: string;
  submittedDate: string;
  status: string;
  comments: string | null;
}

export default function ContractAIPipelinePage() {
  const [applications, setApplications] = useState<ApplicationPipelineItem[]>([]);
  const [selectedStage, setSelectedStage] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadPipelineData() {
      try {
        const res = await fetch("/api/applications");
        const data = await res.json();
        if (data.success && data.applications) {
          setApplications(data.applications);
        }
      } catch (e) {
        console.error("Error loading pipeline data:", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadPipelineData();
  }, []);

  const getStageForApp = (app: ApplicationPipelineItem): string => {
    if (app.vendor?.allocatedSlotNumber) return "Allocated";
    if (app.vendor?.permitNumber) return "Permit Generated";
    if (app.comments?.includes("Payment Complete")) return "Payment Complete";
    if (app.status === "APPROVED") return "Payment Pending";
    if (app.status === "IN_REVIEW") return "Committee Review";
    if (app.status === "SUBMITTED") return "Verification";
    if (app.status === "DRAFT") return "Draft";
    return app.status;
  };

  const getStageIndex = (stageName: string) => {
    const idx = STAGES.findIndex((s) => s.toLowerCase() === stageName.toLowerCase());
    return idx >= 0 ? idx : 1;
  };

  const filtered = applications.filter((app) => {
    if (selectedStage === "all") return true;
    const stage = getStageForApp(app);
    return stage.toLowerCase() === selectedStage.toLowerCase();
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
            <span>Governance</span>
            <span>/</span>
            <span>9-Stage Contract Pipeline</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display mt-0.5">
            Municipal Street Vending 9-Stage Permit Lifecycle
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time database tracking across 9 explicit stages: Draft → Submitted → Verification → Committee Review → Approved → Payment Pending → Payment Complete → Permit Generated → Allocated.
          </p>
        </div>

        <div className="flex items-center space-x-2 px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl text-xs font-bold">
          <Zap className="w-4 h-4 text-amber-500 fill-amber-400" />
          <span>Prisma Live Database Pipeline</span>
        </div>
      </div>

      {/* 9-Stage Workflow Visual Indicator */}
      <Card variant="blue" className="p-4 overflow-x-auto">
        <div className="min-w-[700px] flex items-center justify-between gap-1">
          {STAGES.map((st, i) => (
            <React.Fragment key={st}>
              <div
                onClick={() => setSelectedStage(st)}
                className={`flex-1 p-2 rounded-xl border text-center cursor-pointer transition-all ${
                  selectedStage.toLowerCase() === st.toLowerCase()
                    ? "bg-blue-600 text-white border-blue-700 font-extrabold shadow-sm"
                    : "bg-white text-slate-700 border-slate-200 hover:border-blue-400 font-bold"
                }`}
              >
                <div className="text-[10px] uppercase font-mono opacity-80">Stage {i + 1}</div>
                <div className="text-xs truncate">{st}</div>
              </div>
              {i < STAGES.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />}
            </React.Fragment>
          ))}
        </div>
      </Card>

      {/* Table Section */}
      <Card variant="default">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle>Vendor Applications & Permit Pipeline ({filtered.length})</CardTitle>
              <CardDescription>
                Live database status for Thiruvananthapuram Municipal Corporation applicants.
              </CardDescription>
            </div>

            <button
              onClick={() => setSelectedStage("all")}
              className={`px-3 py-1 rounded-lg text-xs font-bold ${
                selectedStage === "all"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Show All Stages ({applications.length})
            </button>
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Application ID</TableHead>
                <TableHead>Vendor & Ward</TableHead>
                <TableHead>Submission Date</TableHead>
                <TableHead>Lifecycle Progression</TableHead>
                <TableHead className="text-right">Current Stage</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-xs text-slate-500">
                    Loading pipeline data from database...
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-xs text-slate-500">
                    No applications currently in stage &quot;{selectedStage}&quot;.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((item) => {
                  const currentStage = getStageForApp(item);
                  const stageIdx = getStageIndex(currentStage);

                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <span className="font-bold text-blue-700 font-mono">{item.appId}</span>
                      </TableCell>

                      <TableCell>
                        <div>
                          <p className="font-bold text-slate-900">{item.vendor?.name || "Vendor"}</p>
                          <p className="text-xs text-slate-500">{item.requestedZoneName}</p>
                        </div>
                      </TableCell>

                      <TableCell>
                        <span className="text-xs text-slate-600">{item.submittedDate}</span>
                      </TableCell>

                      <TableCell className="w-64">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] font-bold text-slate-700">
                            <span>Stage {stageIdx + 1} of 9</span>
                            <span>{Math.round(((stageIdx + 1) / 9) * 100)}%</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${((stageIdx + 1) / 9) * 100}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="text-right">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                            currentStage === "Allocated"
                              ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                              : currentStage === "Permit Generated" || currentStage === "Approved"
                              ? "bg-sky-100 text-sky-900 border border-sky-300"
                              : currentStage === "REJECTED"
                              ? "bg-rose-100 text-rose-900 border border-rose-300"
                              : "bg-amber-100 text-amber-900 border border-amber-300"
                          }`}
                        >
                          {currentStage}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
