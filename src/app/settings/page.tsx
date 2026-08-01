"use client";

import React, { useState, useEffect } from "react";
import { Save, RotateCcw, ShieldCheck, History, Sliders } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";

interface ScoringRuleItem {
  id: string;
  key: string;
  name: string;
  weight: number;
  category: string;
  description: string;
}

interface AuditLogItem {
  id: string;
  action: string;
  performedBy: string;
  targetResource: string;
  details: string;
  createdAt: string;
}

export default function SettingsAndAuditLogsPage() {
  const [rules, setRules] = useState<ScoringRuleItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadSettingsData = async () => {
    setIsLoading(true);
    try {
      const [rRes, aRes] = await Promise.all([
        fetch("/api/settings/scoring"),
        fetch("/api/audit-logs"),
      ]);
      const rData = await rRes.json();
      const aData = await aRes.json();

      if (rData.success && rData.rules) setRules(rData.rules);
      if (aData.success && aData.logs) setAuditLogs(aData.logs);
    } catch (e) {
      console.error("Error loading settings data:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSettingsData();
  }, []);

  const handleRuleWeightChange = (key: string, newWeight: number) => {
    setRules((prev) =>
      prev.map((r) => (r.key === key ? { ...r, weight: newWeight } : r))
    );
  };

  const handleSaveRules = async () => {
    setIsSaving(true);
    try {
      for (const rule of rules) {
        await fetch("/api/settings/scoring", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: rule.key, weight: rule.weight }),
        });
      }
      alert("Scoring rules and weights saved permanently to SQLite database!");
      loadSettingsData();
    } catch (err: any) {
      alert(`Error saving scoring rules: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const totalWeight = rules.reduce((acc, r) => acc + (r.weight || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
            <span>Administration</span>
            <span>/</span>
            <span>Scoring Rules & Audit Log</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display mt-0.5">
            TMC System Settings & Municipal Audit Trail
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Configure scoring engine parameters and review immutable database audit logs for all municipal operations.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            variant="primary"
            onClick={handleSaveRules}
            isLoading={isSaving}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Save Scoring Weights
          </Button>
        </div>
      </div>

      {/* 1. SCORING RULES CONFIGURATION */}
      <Card variant="default">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>1. Allocation Engine Scoring Weights (SQLite Stored)</CardTitle>
              <CardDescription>
                When updated, new weights are saved permanently in SQLite and applied to instant allocation calculations.
              </CardDescription>
            </div>

            <Badge variant="zone_4">Total Weight Sum: {totalWeight}%</Badge>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {rules.map((rule) => (
              <div key={rule.key} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="text-xs font-bold text-slate-800 uppercase block truncate" title={rule.name}>
                  {rule.name}
                </label>
                <Input
                  type="number"
                  value={rule.weight}
                  onChange={(e) => handleRuleWeightChange(rule.key, Number(e.target.value))}
                />
                <p className="text-[11px] text-slate-500 line-clamp-2">{rule.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 2. MUNICIPAL AUDIT LOG TRAIL */}
      <Card variant="blue">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <History className="w-5 h-5 text-blue-700" />
              <div>
                <CardTitle>2. Municipal Operations Audit Log ({auditLogs.length})</CardTitle>
                <CardDescription>
                  Immutable history of approvals, rejections, edits, spot allocations, payments, and permit generation.
                </CardDescription>
              </div>
            </div>

            <Badge variant="highlight">Prisma Audit Log Model</Badge>
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Performed By</TableHead>
                <TableHead>Target Resource</TableHead>
                <TableHead>Operation Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-xs text-slate-500">
                    Loading audit trail from database...
                  </TableCell>
                </TableRow>
              ) : auditLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-xs text-slate-500">
                    No audit log records found in database.
                  </TableCell>
                </TableRow>
              ) : (
                auditLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <span className="text-xs text-slate-500 font-mono">
                        {new Date(log.createdAt).toLocaleString("en-IN")}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-blue-100 text-blue-900 border border-blue-200">
                        {log.action}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-slate-900">{log.performedBy}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-semibold text-slate-800">{log.targetResource}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-slate-600">{log.details}</span>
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
