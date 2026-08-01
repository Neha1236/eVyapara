"use client";

import React, { useState, useEffect } from "react";
import {
  UserCheck,
  QrCode,
  CheckCircle2,
  Plus,
  Bell,
  FileText,
  Upload,
  Clock,
  MapPin,
  Building2,
  AlertCircle,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { EVyaparaAIAssistant } from "@/components/ui/EVyaparaAIAssistant";
import { AIFeeCalculatorCard } from "@/components/ui/AIFeeCalculatorCard";
import { AISuitabilityScoreCard } from "@/components/ui/AISuitabilityScoreCard";
import { useAuth } from "@/lib/context/AuthContext";
import { useLanguage } from "@/lib/context/LanguageContext";
import { formatCurrency } from "@/lib/utils";

interface DBApplication {
  id: string;
  appId: string;
  requestedZoneName: string;
  wardName: string;
  title: string;
  status: string; // "SUBMITTED", "APPROVED", "REJECTED", "REQUEST_CHANGES"
  assignedSlot?: string;
  submittedDate: string;
  businessType?: string;
  stallSize?: string;
  operatingHours?: string;
}

interface DBNotification {
  id: string;
  title: string;
  content: string;
  severity: string;
  createdAt: string;
}

export default function VendorDashboardPage() {
  const { user, activeVendor } = useAuth();
  const { t } = useLanguage();

  const [applicationsList, setApplicationsList] = useState<DBApplication[]>([]);
  const [notificationsList, setNotificationsList] = useState<DBNotification[]>([]);
  const [vendorData, setVendorData] = useState<any>(null);
  const [zones, setZones] = useState<any[]>([]);

  // Application Modal & Form State
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [formStep, setFormStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields
  const [applicantName, setApplicantName] = useState(user?.name || activeVendor?.name || "");
  const [applicantPhone, setApplicantPhone] = useState(user?.mobile || activeVendor?.contactMobile || "+91 ");
  const [applicantEmail, setApplicantEmail] = useState(user?.email || activeVendor?.contactEmail || "");
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [address, setAddress] = useState("");

  const [businessType, setBusinessType] = useState("Stationary Vending Pod");
  const [category, setCategory] = useState(activeVendor?.businessCategory || "Fresh Vegetables & Organic Produce");
  const [preferredWard, setPreferredWard] = useState("Chalai");
  const [preferredZoneId, setPreferredZoneId] = useState("");
  const [stallSize, setStallSize] = useState("6x4 ft Standard Pod");
  const [operatingHours, setOperatingHours] = useState("06:00 AM - 09:00 PM");

  // Files
  const [aadhaarFile, setAadhaarFile] = useState<File | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [supportingFile, setSupportingFile] = useState<File | null>(null);

  const [showQrModal, setShowQrModal] = useState(false);
  const [showRenewalModal, setShowRenewalModal] = useState(false);
  const [renewalYears, setRenewalYears] = useState("1");
  const [renewalComments, setRenewalComments] = useState("");
  const [renewalSubmitting, setRenewalSubmitting] = useState(false);
  const [renewalMsg, setRenewalMsg] = useState("");

  // Fetch Vendor & Application Data from API
  const fetchVendorData = async () => {
    try {
      // 1. Fetch Zones for dropdown
      const zRes = await fetch("/api/zones");
      const zData = await zRes.json();
      if (zData.success && zData.zones?.length > 0) {
        setZones(zData.zones);
        if (!preferredZoneId) setPreferredZoneId(zData.zones[0].id || zData.zones[0].zoneId);
      }

      // 2. Fetch Vendor Record
      const targetId = activeVendor?.id || activeVendor?.vendorId;
      if (targetId) {
        const vRes = await fetch(`/api/vendors/${targetId}`);
        const vData = await vRes.json();
        if (vData.success && vData.vendor) {
          setVendorData(vData.vendor);
        }
      }

      // 3. Fetch Applications
      const appRes = await fetch("/api/applications");
      const appData = await appRes.json();
      if (appData.success && appData.applications) {
        const userApps = appData.applications.filter(
          (a: any) =>
            a.vendorId === activeVendor?.vendorId ||
            a.vendorId === activeVendor?.id ||
            a.vendor?.id === activeVendor?.id
        );
        setApplicationsList(userApps);
      }

      // 4. Fetch Notifications
      if (targetId) {
        const notifRes = await fetch(`/api/notifications?vendorId=${targetId}`);
        const notifData = await notifRes.json();
        if (notifData.success && notifData.notifications) {
          setNotificationsList(notifData.notifications);
        }
      }
    } catch (e) {
      console.error("Error fetching vendor portal data:", e);
    }
  };

  useEffect(() => {
    fetchVendorData();
    const interval = setInterval(() => {
      fetchVendorData();
    }, 3000);
    return () => clearInterval(interval);
  }, [activeVendor]);

  const currentVendor = vendorData || activeVendor;
  const permitStatus = currentVendor?.permitStatus || "not_applied";
  const permitNumber = currentVendor?.permitNumber;
  const allocatedSlot = currentVendor?.allocatedSlotNumber;
  const allocatedZoneName = currentVendor?.allocatedZoneName;

  // Permit Expiry & Remaining Days Calculation
  const expiryDateObj = currentVendor?.permitExpiryDate ? new Date(currentVendor.permitExpiryDate) : null;
  const todayObj = new Date();
  const remainingDays = expiryDateObj && !isNaN(expiryDateObj.getTime())
    ? Math.ceil((expiryDateObj.getTime() - todayObj.getTime()) / (1000 * 60 * 60 * 24))
    : 7;

  const handleRequestRenewal = async (e: React.FormEvent) => {
    e.preventDefault();
    setRenewalSubmitting(true);
    setRenewalMsg("");

    try {
      const res = await fetch("/api/permits/renew", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId: currentVendor?.id || activeVendor?.id || activeVendor?.vendorId,
          durationYears: Number(renewalYears),
          comments: renewalComments,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setRenewalMsg(data.message || "✓ Renewal request submitted!");
        fetchVendorData();
        setTimeout(() => {
          setShowRenewalModal(false);
          setRenewalMsg("");
        }, 1800);
      } else {
        alert("Renewal Error: " + data.error);
      }
    } catch {
      alert("Network error submitting renewal request.");
    } finally {
      setRenewalSubmitting(false);
    }
  };

  const uploadSingleFile = async (file: File, docType: string) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("vendorId", currentVendor?.id || currentVendor?.vendorId || activeVendor?.id || "");
    fd.append("docType", docType);

    const res = await fetch("/api/documents/upload", {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    return data.success ? data.document.id : null;
  };

  const handleCreateApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const zone = zones.find((z) => z.id === preferredZoneId || z.zoneId === preferredZoneId) || zones[0];
      const uploadedDocIds: string[] = [];

      // Upload files if selected
      if (aadhaarFile) {
        const id = await uploadSingleFile(aadhaarFile, "AADHAAR");
        if (id) uploadedDocIds.push(id);
      }
      if (photoFile) {
        const id = await uploadSingleFile(photoFile, "PHOTO");
        if (id) uploadedDocIds.push(id);
      }
      if (supportingFile) {
        const id = await uploadSingleFile(supportingFile, "SUPPORTING_DOC");
        if (id) uploadedDocIds.push(id);
      }

      // Create Application
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId: currentVendor?.id || currentVendor?.vendorId || activeVendor?.id || "",
          requestedZoneId: zone?.id || zone?.zoneId,
          requestedZoneName: zone?.zoneName || "Chalai Bazaar Heritage Vending Corridor",
          wardName: zone ? `${zone.wardName} (Ward ${zone.wardNumber})` : "Chalai (Ward 39)",
          title: `Vendor Permit Application for ${zone?.zoneName || "Spot Location"}`,
          applicantName,
          applicantPhone,
          applicantEmail,
          aadhaarNumber,
          address,
          businessType,
          category,
          preferredWard,
          preferredLocation: zone?.zoneName,
          stallSize,
          operatingHours,
          documentIds: uploadedDocIds,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setShowApplyModal(false);
        setFormStep(1);
        alert(`Application ${data.application.appId} submitted successfully! Your status is now Pending Review.`);
        fetchVendorData();
      } else {
        alert(`Submission Error: ${data.error}`);
      }
    } catch (err: any) {
      alert(`Submission Error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Vendor Welcome Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs uppercase font-extrabold tracking-widest text-slate-900 mb-1">
            <UserCheck className="w-4 h-4" />
            <span>{t("vendor.welcomeHeader")}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight font-display">
            {t("vendor.welcomeTitle")}, {user?.name || currentVendor?.name || "Street Vendor"}
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-slate-900 mt-1 max-w-xl">
            {t("vendor.tmcVendorId")}:{" "}
            <span className="underline">
              {currentVendor?.vendorId && currentVendor.vendorId !== "Pending Assignment"
                ? currentVendor.vendorId
                : t("status.pendingAssignment")}
            </span>{" "}
            • {t("vendor.registeredContact")}: {currentVendor?.contactMobile || user?.mobile || "+91 "}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            variant="primary"
            className="bg-slate-950 text-white hover:bg-slate-800 font-extrabold"
            onClick={() => {
              setFormStep(1);
              setShowApplyModal(true);
            }}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            {t("vendor.applyPermitBtn")}
          </Button>
          {permitNumber && (
            <Button
              variant="outline"
              className="bg-white text-slate-950 border-slate-900 font-extrabold hover:bg-slate-100"
              onClick={() => setShowQrModal(true)}
              leftIcon={<QrCode className="w-4 h-4" />}
            >
              {t("vendor.digitalQrPassBtn")}
            </Button>
          )}
        </div>
      </div>

      {/* DEDICATED AI DYNAMIC FEE CALCULATION & AI SUITABILITY SCORE GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AIFeeCalculatorCard
          zoneCategory={currentVendor?.preferredWard || "Premium"}
          businessCategory={currentVendor?.businessCategory || "Fresh Vegetables & Organic Produce"}
          stallSize="Medium (6x4 ft)"
        />
        <AISuitabilityScoreCard
          businessCategory={currentVendor?.businessCategory || "Fresh Vegetables & Organic Produce"}
          preferredWard={currentVendor?.preferredWard || "Chalai"}
          stallSize="6x4 ft Standard Pod"
        />
      </div>

      {/* PERMIT EXPIRY & RENEWAL REMINDER BANNER */}
      {permitNumber && (remainingDays <= 30 || currentVendor?.renewalStatus === "requested") && (
        <Card variant="yellow" className="p-5 border-2 border-amber-400 bg-amber-50/90 space-y-3 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start space-x-3">
              <Clock className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-base font-extrabold text-slate-900 font-display">
                    Street Vendor Permit Renewal Notice
                  </h4>
                  <span className="px-2 py-0.5 text-[10px] font-black uppercase rounded bg-amber-200 text-amber-950 border border-amber-400">
                    {remainingDays > 0 ? `${remainingDays} Days Remaining` : "Expired"}
                  </span>
                </div>
                <p className="text-xs text-slate-800 font-semibold">
                  "Your Street Vendor Permit ({permitNumber}) expires in {remainingDays > 0 ? remainingDays : 0} days. Please renew it to continue operating legally."
                </p>
                <p className="text-[11px] text-slate-600">
                  Issue Date: {currentVendor?.permitIssueDate || "08-Aug-2025"} • Expiry Date: {currentVendor?.permitExpiryDate || "08-Aug-2026"}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              {currentVendor?.renewalStatus === "requested" ? (
                <div className="px-3 py-1.5 bg-blue-100 text-blue-900 text-xs font-bold rounded-xl border border-blue-300 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-blue-600 animate-spin" style={{ animationDuration: "8s" }} />
                  <span>Renewal Under Review by TMC</span>
                </div>
              ) : (
                <Button
                  variant="primary"
                  className="bg-amber-600 hover:bg-amber-700 text-slate-950 font-black shadow-xs"
                  onClick={() => setShowRenewalModal(true)}
                  leftIcon={<RefreshCw className="w-4 h-4" />}
                >
                  Renew Permit Now
                </Button>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* OFFICER ACTION BANNER: REQUEST_CHANGES */}
      {applicationsList.some((a) => a.status === "REQUEST_CHANGES") && (
        <Card variant="yellow" className="p-5 border-2 border-purple-300 space-y-3 shadow-md bg-purple-50">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
            <div className="space-y-1 flex-1">
              <h4 className="text-base font-extrabold text-slate-900 font-display">
                Additional Documents Requested by Municipal Officer
              </h4>
              <p className="text-xs text-slate-700 font-medium">
                Officer Review Remarks:{" "}
                <strong className="text-slate-900 font-mono">
                  {applicationsList.find((a) => a.status === "REQUEST_CHANGES")?.title || "Please re-upload your document."}
                </strong>
              </p>
              <div className="pt-2 flex items-center space-x-3">
                <input
                  type="file"
                  id="reupload-doc"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      await uploadSingleFile(file, "SUPPORTING_DOC");
                      alert("Requested document uploaded! Application resubmitted for Officer review.");
                      fetchVendorData();
                    }
                  }}
                />
                <Button
                  variant="primary"
                  size="sm"
                  className="bg-purple-700 text-white hover:bg-purple-800 font-extrabold"
                  leftIcon={<Upload className="w-4 h-4" />}
                  onClick={() => document.getElementById("reupload-doc")?.click()}
                >
                  Re-Upload Document Now
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* OFFICER ACTION BANNER: REJECTED */}
      {applicationsList.some((a) => a.status === "REJECTED") && (
        <Card variant="default" className="p-5 border-2 border-rose-300 space-y-3 bg-rose-50 shadow-md">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
            <div className="space-y-1 flex-1">
              <h4 className="text-base font-extrabold text-slate-900 font-display">
                Application Rejected by Town Vending Committee
              </h4>
              <p className="text-xs text-slate-700 font-medium">
                Your permit application was not approved. You can submit a new application with updated vending preferences or documents.
              </p>
              <div className="pt-2">
                <Button
                  variant="primary"
                  size="sm"
                  className="bg-rose-700 text-white hover:bg-rose-800 font-extrabold"
                  onClick={() => {
                    setFormStep(1);
                    setShowApplyModal(true);
                  }}
                  leftIcon={<Plus className="w-4 h-4" />}
                >
                  Submit New Permit Application
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Real Allocation & Status Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CARD 1: PERMIT STATUS (Overflow Fix Applied) */}
        <Card variant="blue" className="p-4 space-y-2 flex flex-col justify-between overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-900 uppercase">Permit Status</span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold capitalize ${
                permitStatus === "valid"
                  ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                  : permitStatus === "pending_review" || permitStatus === "pending_approval"
                  ? "bg-amber-100 text-amber-900 border border-amber-300"
                  : permitStatus === "rejected"
                  ? "bg-rose-100 text-rose-900 border border-rose-300"
                  : "bg-slate-200 text-slate-700 border border-slate-300"
              }`}
            >
              {permitStatus === "valid"
                ? "Permit Issued"
                : permitStatus === "pending_review" || permitStatus === "pending_approval" || applicationsList.some(a => a.status === "SUBMITTED" || a.status === "IN_REVIEW")
                ? "Pending Municipal Review"
                : permitStatus === "not_applied"
                ? "Not Applied"
                : permitStatus}
            </span>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-slate-500 font-medium">Official Permit Status</p>
            {permitNumber ? (
              <p
                className="text-xs sm:text-sm font-extrabold text-slate-900 font-mono tracking-tight break-all"
                title={permitNumber}
              >
                {permitNumber}
              </p>
            ) : applicationsList.length > 0 ? (
              <p className="text-base font-extrabold text-amber-800 font-display">
                Application Submitted
              </p>
            ) : (
              <p className="text-base font-extrabold text-slate-400 font-display">
                Not Applied
              </p>
            )}
          </div>

          <p className="text-[11px] text-slate-500 pt-1 border-t border-blue-100">
            {permitNumber
              ? `Expires: ${currentVendor?.permitExpiryDate || "31-Dec-2026"}`
              : applicationsList.length > 0
              ? "Awaiting TMC Town Vending Committee Approval"
              : "Click 'Apply for Vendor Permit' to submit"}
          </p>
        </Card>

        {/* CARD 2: ALLOCATED SPOT LOCATION */}
        <Card variant="default" className="p-4 space-y-2 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Allocated Spot Location</span>
            <Badge variant={allocatedSlot ? "zone_4" : "zone_1"}>
              {allocatedSlot ? "Assigned" : "Unallocated"}
            </Badge>
          </div>

          <div className="space-y-0.5">
            <p className="text-xl font-extrabold text-slate-900 font-display">
              {allocatedSlot || "No Spot Allocated"}
            </p>
            <p className="text-xs text-slate-600 truncate">
              {allocatedZoneName || "Awaiting Officer Approval"}
            </p>
          </div>

          <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
            {allocatedSlot ? "TMC Vending Corridor Spot" : "Requires approved permit"}
          </p>
        </Card>

        {/* CARD 3: ACTIVE APPLICATIONS */}
        <Card variant="default" className="p-4 space-y-2 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Active Applications</span>
            <Badge variant="zone_4">{applicationsList.length} Total</Badge>
          </div>

          <p className="text-2xl font-black text-slate-900 font-display">
            {applicationsList.length === 0 ? "0 Applications" : `${applicationsList.length} Submitted`}
          </p>

          <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
            {applicationsList.length === 0 ? "No active applications" : "Track status below"}
          </p>
        </Card>

        {/* CARD 4: ANNUAL FEE & FEES */}
        <Card variant="yellow" className="p-4 space-y-2 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-900 uppercase">Annual Permit Fee</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          </div>

          <p className="text-2xl font-black text-slate-900 font-display">
            {currentVendor?.annualFeeINR && currentVendor.annualFeeINR > 0 ? formatCurrency(currentVendor.annualFeeINR) : "₹0 (Unassigned)"}
          </p>

          <p className="text-[11px] text-amber-900 pt-1 border-t border-amber-200">
            {permitNumber ? "Annual Street Vendor Fee" : "Calculated upon approval"}
          </p>
        </Card>
      </div>

      {/* Submitted Applications List */}
      <Card variant="default" className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 font-display">
              My Vending Applications ({applicationsList.length})
            </h3>
            <p className="text-xs text-slate-500">Live status updates from TMC Town Vending Committee.</p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setFormStep(1);
              setShowApplyModal(true);
            }}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            New Application
          </Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Application ID</TableHead>
              <TableHead>Requested Zone & Ward</TableHead>
              <TableHead>Submission Date</TableHead>
              <TableHead>Current Status</TableHead>
              <TableHead className="text-right">Assigned Slot</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applicationsList.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-xs text-slate-500">
                  <div className="space-y-2 max-w-sm mx-auto">
                    <p className="font-bold text-slate-800 text-sm">No Permit Applications Submitted Yet</p>
                    <p className="text-slate-500">Click "Apply for Vendor Permit" above to fill your personal & business information and upload your documents.</p>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setFormStep(1);
                        setShowApplyModal(true);
                      }}
                      leftIcon={<Plus className="w-3.5 h-3.5" />}
                    >
                      Apply for Vendor Permit Now
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              applicationsList.map((app) => (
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
                        : "Pending Review"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-slate-900">
                    {app.assignedSlot || "Unassigned"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Notifications Section */}
      <Card variant="default" className="p-5 space-y-3">
        <div className="flex items-center space-x-2 pb-2 border-b border-slate-200">
          <Bell className="w-5 h-5 text-blue-600" />
          <h3 className="text-base font-bold text-slate-900 font-display">
            My Database Notifications ({notificationsList.length})
          </h3>
        </div>

        <div className="space-y-2">
          {notificationsList.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">No notifications found.</p>
          ) : (
            notificationsList.map((notif) => (
              <div key={notif.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-start space-x-3">
                <div className="p-2 rounded-lg bg-blue-100 text-blue-800 shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-slate-900">{notif.title}</p>
                  <p className="text-xs text-slate-600">{notif.content}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* COMPLETE MULTI-STEP VENDOR PERMIT APPLICATION MODAL */}
      <Modal
        isOpen={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        title="Official TMC Vendor Permit Application"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateApplication} className="space-y-5">
          {/* Step Indicator Bar */}
          <div className="flex items-center justify-between p-2 bg-slate-100 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setFormStep(1)}
              className={`px-3 py-1.5 rounded-lg ${formStep === 1 ? "bg-blue-600 text-white" : "text-slate-600"}`}
            >
              1. Personal Details
            </button>
            <button
              type="button"
              onClick={() => setFormStep(2)}
              className={`px-3 py-1.5 rounded-lg ${formStep === 2 ? "bg-blue-600 text-white" : "text-slate-600"}`}
            >
              2. Business Info
            </button>
            <button
              type="button"
              onClick={() => setFormStep(3)}
              className={`px-3 py-1.5 rounded-lg ${formStep === 3 ? "bg-blue-600 text-white" : "text-slate-600"}`}
            >
              3. Document Uploads
            </button>
          </div>

          {/* STEP 1: PERSONAL DETAILS */}
          {formStep === 1 && (
            <div className="space-y-4">
              <h4 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                Step 1: Applicant Personal Information
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Applicant Name"
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                />
                <Input
                  label="Mobile Contact Number"
                  required
                  value={applicantPhone}
                  onChange={(e) => setApplicantPhone(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Email Address"
                  type="email"
                  required
                  value={applicantEmail}
                  onChange={(e) => setApplicantEmail(e.target.value)}
                />
                <Input
                  label="Aadhaar Card Number (12-digit)"
                  placeholder="e.g. 5432 8765 1092"
                  required
                  value={aadhaarNumber}
                  onChange={(e) => setAadhaarNumber(e.target.value)}
                />
              </div>

              <Input
                label="Residential Address"
                placeholder="House No, Street Name, Ward, Thiruvananthapuram"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />

              <div className="pt-3 flex justify-end">
                <Button variant="primary" type="button" onClick={() => setFormStep(2)}>
                  Next: Business Information →
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2: BUSINESS INFORMATION */}
          {formStep === 2 && (
            <div className="space-y-4">
              <h4 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                Step 2: Business & Vending Location Details
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Business Vending Type"
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  options={[
                    { label: "Stationary Vending Pod", value: "Stationary Vending Pod" },
                    { label: "Mobile Pushcart", value: "Mobile Pushcart" },
                    { label: "Kiosk / Heritage Counter", value: "Kiosk / Heritage Counter" },
                    { label: "Rotational Food Truck / Cart", value: "Rotational Food Truck / Cart" },
                  ]}
                />

                <Select
                  label="Business Product Category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  options={[
                    { label: "Fresh Vegetables & Organic Produce", value: "Fresh Vegetables & Organic Produce" },
                    { label: "Textiles & Garments", value: "Textiles & Garments" },
                    { label: "Artisanal Coffee & Fresh Snacks", value: "Artisanal Coffee & Fresh Snacks" },
                    { label: "Spices & Grocery Items", value: "Spices & Grocery Items" },
                    { label: "Flowers & Puja Supplies", value: "Flowers & Puja Supplies" },
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Preferred TMC Ward"
                  value={preferredWard}
                  onChange={(e) => setPreferredWard(e.target.value)}
                  options={[
                    { label: "Chalai (Ward 39)", value: "Chalai" },
                    { label: "East Fort (Ward 38)", value: "East Fort" },
                    { label: "Palayam (Ward 26)", value: "Palayam" },
                    { label: "Thampanoor (Ward 25)", value: "Thampanoor" },
                    { label: "Kazhakoottam (Ward 1)", value: "Kazhakoottam" },
                  ]}
                />

                <Select
                  label="Preferred Vending Zone / Location"
                  value={preferredZoneId}
                  onChange={(e) => setPreferredZoneId(e.target.value)}
                  options={zones.map((z) => ({
                    label: `${z.zoneName} (${z.wardName})`,
                    value: z.id || z.zoneId,
                  }))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Required Stall / Spot Size"
                  value={stallSize}
                  onChange={(e) => setStallSize(e.target.value)}
                  options={[
                    { label: "6x4 ft Standard Pod", value: "6x4 ft Standard Pod" },
                    { label: "8x6 ft Large Commercial Stall", value: "8x6 ft Large Commercial Stall" },
                    { label: "10x10 ft Kiosk Space", value: "10x10 ft Kiosk Space" },
                  ]}
                />

                <Input
                  label="Daily Operating Hours"
                  placeholder="e.g. 06:00 AM - 09:00 PM"
                  value={operatingHours}
                  onChange={(e) => setOperatingHours(e.target.value)}
                />
              </div>

              {/* eVyapara AI Recommendation Module */}
              <EVyaparaAIAssistant
                mode="vendor"
                businessCategory={category}
                preferredWard={preferredWard}
                stallSize={stallSize}
                operatingHours={operatingHours}
                onApplyRecommendation={(rec) => {
                  if (rec.wardName) setPreferredWard(rec.wardName.split(" ")[0]);
                  if (rec.zoneId) setPreferredZoneId(rec.zoneId);
                  if (rec.category) setCategory(rec.category);
                  if (rec.size) setStallSize(rec.size);
                }}
              />

              {/* Dynamic Real-Time AI Fee Calculation */}
              <AIFeeCalculatorCard
                zoneCategory={preferredWard || "Premium"}
                businessCategory={category}
                stallSize={stallSize}
              />

              <div className="pt-3 flex justify-between">
                <Button variant="outline" type="button" onClick={() => setFormStep(1)}>
                  ← Back to Personal Info
                </Button>
                <Button variant="primary" type="button" onClick={() => setFormStep(3)}>
                  Next: Upload Documents →
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: DOCUMENT UPLOADS */}
          {formStep === 3 && (
            <div className="space-y-4">
              <h4 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                Step 3: Upload Required Documents
              </h4>

              <div className="space-y-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <label className="text-xs font-bold text-slate-900 flex items-center justify-between">
                    <span>1. Aadhaar Card Document (PDF/Image)</span>
                    <span className="text-[10px] text-blue-600 font-bold">Mandatory</span>
                  </label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setAadhaarFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-slate-600"
                  />
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <label className="text-xs font-bold text-slate-900 flex items-center justify-between">
                    <span>2. Applicant Passport Photo (JPEG/PNG)</span>
                    <span className="text-[10px] text-blue-600 font-bold">Mandatory</span>
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-slate-600"
                  />
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <label className="text-xs font-bold text-slate-900 flex items-center justify-between">
                    <span>3. Supporting Document (Trade License / ID Proof)</span>
                    <span className="text-[10px] text-slate-400">Optional</span>
                  </label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setSupportingFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-slate-600"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-between border-t border-slate-100">
                <Button variant="outline" type="button" onClick={() => setFormStep(2)}>
                  ← Back to Business Info
                </Button>
                <Button variant="primary" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting Application..." : "Submit Permit Application"}
                </Button>
              </div>
            </div>
          )}
        </form>
      </Modal>

      {/* QR Code Pass Modal */}
      {showQrModal && (
        <Modal isOpen={showQrModal} onClose={() => setShowQrModal(false)} title="Official TMC Vendor Permit Pass" maxWidth="md">
          <div className="text-center space-y-4 py-2">
            <div className="w-44 h-44 mx-auto bg-slate-900 rounded-2xl flex flex-col items-center justify-center p-4 text-white shadow-lg border-4 border-amber-400">
              <QrCode className="w-28 h-28 text-white" />
              <p className="text-[10px] font-mono mt-2 text-amber-300">{currentVendor?.qrCodeId || "QR-TMC-2026"}</p>
            </div>
            <div>
              <h4 className="text-lg font-black font-display">{user?.name || currentVendor?.name || "Street Vendor"}</h4>
              <p className="text-xs font-mono font-bold text-blue-700">Permit #: {permitNumber}</p>
              <p className="text-xs text-slate-500">Allocated Spot: {allocatedSlot || "Slot #B-14"}</p>
            </div>
          </div>
        </Modal>
      )}

      {/* Permit Renewal Modal */}
      {showRenewalModal && (
        <Modal
          isOpen={showRenewalModal}
          onClose={() => setShowRenewalModal(false)}
          title="Renew Street Vendor Permit"
          maxWidth="md"
        >
          <form onSubmit={handleRequestRenewal} className="space-y-4 py-1">
            <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
                <Clock className="w-4 h-4 text-amber-700" />
                <span>Permit Renewal Details — TMC Registration</span>
              </div>
              <p className="text-xs text-amber-900 font-medium">
                Current Permit: <strong>{permitNumber || currentVendor?.vendorId || "TMC-VND-2026"}</strong>
              </p>
              <p className="text-[11px] text-amber-800">
                Current Expiry: {currentVendor?.permitExpiryDate || "08-Aug-2026"} ({remainingDays > 0 ? remainingDays : 0} days remaining)
              </p>
            </div>

            {renewalMsg && (
              <div className="p-3 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{renewalMsg}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">
                Renewal Extension Period
              </label>
              <Select
                value={renewalYears}
                onChange={(e) => setRenewalYears(e.target.value)}
              >
                <option value="1">1 Year Extension (₹1,800 / year)</option>
                <option value="2">2 Years Extension (₹3,600 total)</option>
              </Select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">
                Renewal Notes / Special Requests (Optional)
              </label>
              <textarea
                className="civic-input w-full p-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none h-20"
                placeholder="Enter any additional requests or comments for Town Vending Committee..."
                value={renewalComments}
                onChange={(e) => setRenewalComments(e.target.value)}
              />
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
              <p className="font-bold text-slate-800 mb-0.5">Demo Simulation Alert:</p>
              <p>✓ Submitting will immediately notify TMC Authority and generate simulated SMS & Email confirmation.</p>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-200">
              <Button type="button" variant="outline" onClick={() => setShowRenewalModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" className="bg-amber-600 hover:bg-amber-700 text-slate-950 font-extrabold" disabled={renewalSubmitting}>
                {renewalSubmitting ? "Submitting Renewal..." : "Submit Renewal Request"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
