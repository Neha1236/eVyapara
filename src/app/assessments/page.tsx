"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Check,
  X,
  Eye,
  FileText,
  AlertTriangle,
  Download,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { EVyaparaAIAssistant } from "@/components/ui/EVyaparaAIAssistant";

interface ApplicationItem {
  id: string;
  appId: string;
  vendorId: string;
  vendorName?: string;
  requestedZoneId?: string;
  requestedZoneName: string;
  wardName: string;
  title: string;
  status: string; // "SUBMITTED", "APPROVED", "REJECTED", "REQUEST_CHANGES"
  assignedSlot?: string;
  submittedDate: string;
  applicantName?: string;
  applicantPhone?: string;
  applicantEmail?: string;
  aadhaarNumber?: string;
  address?: string;
  businessType?: string;
  category?: string;
  preferredWard?: string;
  preferredLocation?: string;
  stallSize?: string;
  operatingHours?: string;
  documents?: any[];
  vendor?: any;
}

export default function RiskAssessmentsPage() {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [zones, setZones] = useState<any[]>([]);

  // Modal State for New Application & Review Modal
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [selectedVendorId, setSelectedVendorId] = useState("");
  const [selectedZoneId, setSelectedZoneId] = useState("");

  const [activeReviewApp, setActiveReviewApp] = useState<ApplicationItem | null>(null);
  const [reviewComments, setReviewComments] = useState("");

  const loadData = async () => {
    try {
      const [appRes, vRes, zRes] = await Promise.all([
        fetch("/api/applications"),
        fetch("/api/vendors"),
        fetch("/api/zones"),
      ]);
      const appData = await appRes.json();
      const vData = await vRes.json();
      const zData = await zRes.json();

      if (appData.success && appData.applications) {
        setApplications(appData.applications);
      }

      if (vData.success && vData.vendors?.length > 0) {
        setVendors(vData.vendors);
        if (!selectedVendorId) setSelectedVendorId(vData.vendors[0].id || vData.vendors[0].vendorId);
      }

      if (zData.success && zData.zones?.length > 0) {
        setZones(zData.zones);
        if (!selectedZoneId) setSelectedZoneId(zData.zones[0].id || zData.zones[0].zoneId);
      }
    } catch (e) {
      console.error("Error loading applications:", e);
    }
  };

  useEffect(() => {
    loadData();

    const interval = setInterval(() => {
      loadData();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleCreateApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    const vendor = vendors.find((v) => v.id === selectedVendorId || v.vendorId === selectedVendorId) || vendors[0];
    const zone = zones.find((z) => z.id === selectedZoneId || z.zoneId === selectedZoneId) || zones[0];

    if (!vendor || !zone) return;

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId: vendor.id || vendor.vendorId,
          requestedZoneId: zone.id || zone.zoneId,
          requestedZoneName: zone.zoneName,
          wardName: zone.wardName,
          title: `Spot Allocation Request for ${zone.zoneName}`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        loadData();
        setIsNewModalOpen(false);
        alert(`Application ${data.application.appId} created for ${vendor.name}!`);
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (err: any) {
      alert(`Error creating application: ${err.message}`);
      setIsNewModalOpen(false);
    }
  };

  const handleUpdateStatus = async (appId: string, newStatus: "APPROVED" | "REJECTED" | "REQUEST_CHANGES", customNote?: string) => {
    try {
      const res = await fetch(`/api/applications/${appId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          comments: customNote || (newStatus === "APPROVED" ? "Approved by TMC Town Vending Officer" : "Application review update"),
        }),
      });
      const data = await res.json();
      if (data.success) {
        loadData();
        setActiveReviewApp(null);
        alert(
          newStatus === "APPROVED"
            ? `Application Approved! Permit credentials & stall allocation generated for vendor.`
            : newStatus === "REQUEST_CHANGES"
            ? `Requested changes sent to vendor.`
            : `Application rejected.`
        );
      } else {
        alert(`Failed to update application: ${data.error}`);
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const filtered = applications.filter((a) => {
    const matchesSearch =
      a.vendor?.name?.toLowerCase().includes(search.toLowerCase()) ||
      a.applicantName?.toLowerCase().includes(search.toLowerCase()) ||
      a.requestedZoneName.toLowerCase().includes(search.toLowerCase()) ||
      a.appId.toLowerCase().includes(search.toLowerCase());
    const matchesTab = activeTab === "all" || a.status.toLowerCase() === activeTab.toLowerCase();
    return matchesSearch && matchesTab;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
            <span>Evaluations</span>
            <span>/</span>
            <span>Risk Assessments & Permit Approvals</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display mt-0.5">
            Vendor Applications & Officer Review Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Inspect applicant personal details, business info, uploaded documents, approve permits, or request changes.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => setIsNewModalOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Create New Application
        </Button>
      </div>

      {/* Filter Tabs & Search */}
      <Card variant="default" className="p-4 space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-1 p-1 bg-slate-100 rounded-xl border border-slate-200 w-full sm:w-auto">
            {["all", "submitted", "approved", "rejected"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${
                  activeTab === tab
                    ? "bg-white text-blue-700 shadow-xs border border-slate-200"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="w-full sm:w-72">
            <Input
              placeholder="Search applications..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
        </div>

        {/* Application Data Table */}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Application ID & Title</TableHead>
              <TableHead>Vendor & Applicant</TableHead>
              <TableHead>Requested Zone & Ward</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Assigned Spot</TableHead>
              <TableHead className="text-right">Officer Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-6 text-xs text-slate-500">
                  No applications found matching criteria.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div>
                      <p className="font-bold text-slate-900">{item.title}</p>
                      <p className="text-xs text-blue-600 font-bold">{item.appId}</p>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div>
                      <p className="font-bold text-slate-800">{item.applicantName || item.vendor?.name || "Vendor"}</p>
                      <p className="text-xs text-slate-500">{item.applicantPhone || item.vendor?.contactMobile}</p>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{item.requestedZoneName}</p>
                      <p className="text-[11px] text-slate-500">{item.wardName}</p>
                    </div>
                  </TableCell>

                  <TableCell>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                        item.status === "APPROVED"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : item.status === "REJECTED"
                          ? "bg-rose-50 text-rose-800 border border-rose-200"
                          : item.status === "REQUEST_CHANGES"
                          ? "bg-purple-50 text-purple-800 border border-purple-200"
                          : "bg-amber-50 text-amber-900 border border-amber-300"
                      }`}
                    >
                      {item.status === "SUBMITTED" ? "Pending Review" : item.status}
                    </span>
                  </TableCell>

                  <TableCell>
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {item.assignedSlot || item.vendor?.allocatedSlotNumber || "Unassigned"}
                    </span>
                  </TableCell>

                  <TableCell className="text-right space-x-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveReviewApp(item)}
                      leftIcon={<Eye className="w-3.5 h-3.5" />}
                    >
                      Review
                    </Button>

                    {item.status === "SUBMITTED" || item.status === "IN_REVIEW" ? (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleUpdateStatus(item.id, "APPROVED")}
                        leftIcon={<Check className="w-3.5 h-3.5" />}
                      >
                        Approve
                      </Button>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* OFFICER APPLICATION REVIEW & DOCUMENT INSPECTION MODAL */}
      {activeReviewApp && (
        <Modal
          isOpen={Boolean(activeReviewApp)}
          onClose={() => setActiveReviewApp(null)}
          title={`Review Application: ${activeReviewApp.appId}`}
          maxWidth="lg"
        >
          <div className="space-y-5">
            {/* Header Status Pill */}
            <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-blue-900 uppercase">Application Status</p>
                <p className="text-sm font-extrabold text-slate-900">{activeReviewApp.status}</p>
              </div>
              <span className="text-xs font-semibold text-slate-600">Submitted: {activeReviewApp.submittedDate}</span>
            </div>

            {/* Applicant Personal Details */}
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                1. Applicant Personal Details
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <div>
                  <p className="font-bold text-slate-400">Applicant Name</p>
                  <p className="font-bold text-slate-900">{activeReviewApp.applicantName || activeReviewApp.vendor?.name || "N/A"}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-400">Mobile Phone</p>
                  <p className="font-bold text-slate-900">{activeReviewApp.applicantPhone || activeReviewApp.vendor?.contactMobile || "N/A"}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-400">Email Address</p>
                  <p className="font-bold text-slate-900">{activeReviewApp.applicantEmail || activeReviewApp.vendor?.contactEmail || "N/A"}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-400">Aadhaar Number</p>
                  <p className="font-bold text-slate-900">{activeReviewApp.aadhaarNumber || "Provided on Document"}</p>
                </div>
                <div className="col-span-2">
                  <p className="font-bold text-slate-400">Residential Address</p>
                  <p className="font-bold text-slate-900">{activeReviewApp.address || "Thiruvananthapuram Municipal Area"}</p>
                </div>
              </div>
            </div>

            {/* Business Specifications */}
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                2. Business & Vending Location Specifications
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <div>
                  <p className="font-bold text-slate-400">Business Type</p>
                  <p className="font-bold text-slate-900">{activeReviewApp.businessType || "Stationary Vending Pod"}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-400">Product Category</p>
                  <p className="font-bold text-slate-900">{activeReviewApp.category || activeReviewApp.vendor?.businessCategory}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-400">Preferred Ward</p>
                  <p className="font-bold text-slate-900">{activeReviewApp.preferredWard || activeReviewApp.wardName}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-400">Target Vending Zone</p>
                  <p className="font-bold text-slate-900">{activeReviewApp.requestedZoneName}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-400">Required Stall Size</p>
                  <p className="font-bold text-slate-900">{activeReviewApp.stallSize || "6x4 ft Standard Pod"}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-400">Operating Hours</p>
                  <p className="font-bold text-slate-900">{activeReviewApp.operatingHours || "06:00 AM - 09:00 PM"}</p>
                </div>
              </div>
            </div>

            {/* EVyapara AI Allocation Recommendation Panel */}
            <EVyaparaAIAssistant
              mode="officer"
              businessCategory={activeReviewApp.category || activeReviewApp.vendor?.businessCategory || "Fresh Vegetables & Organic Produce"}
              preferredWard={activeReviewApp.preferredWard || activeReviewApp.wardName}
              operatingHours={activeReviewApp.operatingHours || "06:00 AM - 09:00 PM"}
              vendorId={activeReviewApp.vendorId}
              requestedZoneId={activeReviewApp.requestedZoneId}
              onOfficerDecision={(action, details) => {
                if (action === "accept" && details?.recommendedSlot) {
                  setReviewComments(`Approved as per Gemini AI recommendation (${details.recommendedSlot})`);
                } else if (action === "override" && details?.remarks) {
                  setReviewComments(`Officer Override: ${details.remarks}`);
                }
              }}
            />

            {/* Uploaded Documents */}
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                3. Uploaded Documents
              </h4>
              <div className="space-y-2">
                {!activeReviewApp.documents || activeReviewApp.documents.length === 0 ? (
                  <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-500">
                    Document records attached to vendor profile. Click below to inspect.
                  </div>
                ) : (
                  activeReviewApp.documents.map((doc) => (
                    <div key={doc.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <FileText className="w-4 h-4 text-blue-600" />
                        <div>
                          <p className="font-bold text-slate-900">{doc.docType} - {doc.fileName}</p>
                          <p className="text-[10px] text-slate-500">Uploaded {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : "Recently"}</p>
                        </div>
                      </div>
                      <a href={doc.filePath} target="_blank" rel="noopener noreferrer" className="text-blue-600 font-bold flex items-center gap-1 hover:underline">
                        <Download className="w-3.5 h-3.5" /> View
                      </a>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Officer Note Input */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-900">Officer Decision Notes / Comments</label>
              <textarea
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500"
                rows={2}
                placeholder="Enter remarks for approval or reasons for requesting document updates..."
                value={reviewComments}
                onChange={(e) => setReviewComments(e.target.value)}
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
              <Button variant="outline" onClick={() => setActiveReviewApp(null)}>
                Close
              </Button>

              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <Button
                  variant="outline"
                  className="border-purple-300 text-purple-800 hover:bg-purple-50"
                  onClick={() => handleUpdateStatus(activeReviewApp.id, "REQUEST_CHANGES", reviewComments)}
                >
                  Request Info
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleUpdateStatus(activeReviewApp.id, "REJECTED", reviewComments)}
                >
                  Reject
                </Button>
                <Button
                  variant="primary"
                  onClick={() => handleUpdateStatus(activeReviewApp.id, "APPROVED", reviewComments)}
                  leftIcon={<Check className="w-4 h-4" />}
                >
                  Approve & Issue Permit
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* New Application Modal */}
      <Modal isOpen={isNewModalOpen} onClose={() => setIsNewModalOpen(false)} title="Create Vendor Spot Application" maxWidth="md">
        <form onSubmit={handleCreateApplication} className="space-y-4">
          <Select
            label="Select Vendor"
            value={selectedVendorId}
            onChange={(e) => setSelectedVendorId(e.target.value)}
            options={vendors.map((v) => ({ label: `${v.name} (${v.vendorId})`, value: v.id || v.vendorId }))}
          />

          <Select
            label="Requested Zone"
            value={selectedZoneId}
            onChange={(e) => setSelectedZoneId(e.target.value)}
            options={zones.map((z) => ({ label: `${z.zoneName} (${z.wardName})`, value: z.id || z.zoneId }))}
          />

          <div className="pt-4 flex justify-end space-x-3 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsNewModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Submit Application</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
