"use client";

import React, { useState, useEffect } from "react";
import {
  MessageSquareWarning,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  User,
  MapPin,
  Clock,
  Send,
  UserCheck,
  Paperclip,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { useLanguage } from "@/lib/context/LanguageContext";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";

interface ComplaintItem {
  id: string;
  complaintId: string;
  category: string;
  subject: string;
  description: string;
  status: string;
  priority: string;
  assignedTo?: string;
  wardName?: string;
  officerReply?: string;
  documents?: string;
  submittedAt: string;
  updatedAt: string;
  vendor?: {
    id: string;
    vendorId: string;
    name: string;
    contactMobile: string;
    contactEmail: string;
    preferredWard: string;
  };
}

export default function MunicipalComplaintsPage() {
  const { t } = useLanguage();
  const [complaints, setComplaints] = useState<ComplaintItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Action Modal State
  const [selectedComplaint, setSelectedComplaint] = useState<ComplaintItem | null>(null);
  const [replyText, setReplyText] = useState("");
  const [newStatus, setNewStatus] = useState("Under Review");
  const [assignedOfficer, setAssignedOfficer] = useState("Dr. Rajesh Sharma (TMC Admin)");
  const [updating, setUpdating] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const fetchAllComplaints = async () => {
    try {
      const res = await fetch("/api/complaints");
      const data = await res.json();
      if (data.success && data.complaints) {
        setComplaints(data.complaints);
      }
    } catch {
      // Ignore network errors
    } finally {
      setLoading(false);
    }
  };

  // Real-time polling every 3 seconds
  useEffect(() => {
    fetchAllComplaints();
    const interval = setInterval(fetchAllComplaints, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateComplaint = async (statusToSet?: string) => {
    if (!selectedComplaint) return;
    setUpdating(true);
    setErrorMsg("");
    setSuccessMsg("");

    const targetStatus = statusToSet || newStatus;

    try {
      const res = await fetch(`/api/complaints/${selectedComplaint.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: targetStatus,
          officerReply: replyText.trim() || undefined,
          assignedTo: assignedOfficer,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSuccessMsg(`✓ Complaint #${selectedComplaint.complaintId} updated to "${targetStatus}". Vendor notified.`);
        fetchAllComplaints();
        setTimeout(() => {
          setSelectedComplaint(null);
          setSuccessMsg("");
          setReplyText("");
        }, 1200);
      } else {
        setErrorMsg(data.error || "Failed to update complaint.");
      }
    } catch {
      setErrorMsg("Network error updating complaint.");
    } finally {
      setUpdating(false);
    }
  };

  const filteredComplaints = complaints.filter((c) => {
    if (filterCategory !== "all" && c.category !== filterCategory) return false;
    if (filterStatus !== "all" && c.status !== filterStatus) return false;
    if (filterPriority !== "all" && c.priority !== filterPriority) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = c.complaintId.toLowerCase().includes(q);
      const matchSubject = c.subject.toLowerCase().includes(q);
      const matchVendor = c.vendor?.name.toLowerCase().includes(q) || c.vendor?.vendorId.toLowerCase().includes(q);
      return matchId || matchSubject || matchVendor;
    }
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Submitted":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200">{t("status.submitted")}</span>;
      case "Under Review":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300">{t("status.underReview")}</span>;
      case "In Progress":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-purple-900 border border-purple-300">{t("status.inProgress")}</span>;
      case "Resolved":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-900 border border-emerald-300">{t("status.resolved")}</span>;
      case "Rejected":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-900 border border-rose-300">{t("status.rejected")}</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">{status}</span>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "Urgent":
        return <span className="px-2 py-0.5 rounded text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-300">Urgent</span>;
      case "High":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">High</span>;
      case "Medium":
        return <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-800 border border-blue-200">Medium</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700">Low</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-blue-400" />
            <h1 className="text-2xl font-black tracking-tight font-display">
              Municipal Complaint & Grievance Management
            </h1>
          </div>
          <p className="text-xs text-slate-300 font-medium">
            Review, investigate, assign, and resolve street vendor grievances across Thiruvananthapuram wards.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold bg-white/10 px-3.5 py-2 rounded-xl border border-white/20">
          <RefreshCw className="w-4 h-4 text-blue-300 animate-spin" style={{ animationDuration: "6s" }} />
          <span>Real-Time Sync Active</span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 border-l-4 border-l-blue-600 space-y-1">
          <p className="text-xs font-semibold text-slate-500">Total Vendor Complaints</p>
          <p className="text-2xl font-black text-slate-900">{complaints.length}</p>
        </Card>
        <Card className="p-4 border-l-4 border-l-amber-500 space-y-1">
          <p className="text-xs font-semibold text-slate-500">Pending Review</p>
          <p className="text-2xl font-black text-amber-600">
            {complaints.filter((c) => c.status === "Submitted" || c.status === "Under Review" || c.status === "In Progress").length}
          </p>
        </Card>
        <Card className="p-4 border-l-4 border-l-emerald-600 space-y-1">
          <p className="text-xs font-semibold text-slate-500">Resolved Complaints</p>
          <p className="text-2xl font-black text-emerald-600">
            {complaints.filter((c) => c.status === "Resolved").length}
          </p>
        </Card>
        <Card className="p-4 border-l-4 border-l-rose-600 space-y-1">
          <p className="text-xs font-semibold text-slate-500">Urgent Priority</p>
          <p className="text-2xl font-black text-rose-600">
            {complaints.filter((c) => c.priority === "Urgent").length}
          </p>
        </Card>
      </div>

      {/* Filter and Table Card */}
      <Card className="p-6 space-y-4 border border-slate-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">All Vendor Grievances</h2>
            <p className="text-xs text-slate-500">Select a complaint to reply, reassign officer, or update resolution status.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Bar */}
            <div className="relative w-48 sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search complaint ID or vendor..."
                className="civic-input pl-8 pr-3 py-1.5 rounded-xl text-xs w-full focus:outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <Select
              className="text-xs py-1.5"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">Category: All</option>
              <option value="Permit">Permit</option>
              <option value="Spot Allocation">Spot Allocation</option>
              <option value="Payment">Payment</option>
              <option value="Harassment">Harassment</option>
              <option value="Technical Issue">Technical Issue</option>
              <option value="Renewal">Renewal</option>
              <option value="Other">Other</option>
            </Select>

            <Select
              className="text-xs py-1.5"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">Status: All</option>
              <option value="Submitted">Submitted</option>
              <option value="Under Review">Under Review</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </Select>

            <Select
              className="text-xs py-1.5"
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
            >
              <option value="all">Priority: All</option>
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-500 text-xs font-medium">Loading vendor complaints...</div>
        ) : filteredComplaints.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <MessageSquareWarning className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No vendor complaints found</p>
            <p className="text-xs text-slate-500">No complaints matching the selected filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Complaint ID</TableHead>
                  <TableHead>Vendor Info</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Assigned Officer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredComplaints.map((c) => (
                  <TableRow key={c.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono font-bold text-blue-900 text-xs">
                      {c.complaintId}
                    </TableCell>
                    <TableCell>
                      <div className="text-xs font-bold text-slate-900">{c.vendor?.name || "Vendor"}</div>
                      <div className="text-[10px] text-slate-500">{c.vendor?.vendorId || "ID"} • {c.wardName || "TMC Ward"}</div>
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-slate-700">
                      {c.category}
                    </TableCell>
                    <TableCell className="text-xs font-medium text-slate-900 max-w-xs truncate">
                      {c.subject}
                    </TableCell>
                    <TableCell>{getPriorityBadge(c.priority)}</TableCell>
                    <TableCell className="text-xs text-slate-600 font-medium">
                      {c.assignedTo || "Unassigned"}
                    </TableCell>
                    <TableCell>{getStatusBadge(c.status)}</TableCell>
                    <TableCell>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setSelectedComplaint(c);
                          setNewStatus(c.status);
                          setReplyText(c.officerReply || "");
                          setAssignedOfficer(c.assignedTo || "Dr. Rajesh Sharma (TMC Admin)");
                        }}
                      >
                        Manage & Reply
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* Action Modal: Officer Response, Status & Assignment */}
      {selectedComplaint && (
        <Modal
          isOpen={!!selectedComplaint}
          onClose={() => setSelectedComplaint(null)}
          title={`Manage Vendor Grievance #${selectedComplaint.complaintId}`}
        >
          <div className="space-y-4 pt-2">
            {errorMsg && (
              <div className="p-3 bg-rose-100 text-rose-900 text-xs font-bold rounded-xl border border-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3 bg-emerald-100 text-emerald-900 text-xs font-bold rounded-xl border border-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Vendor Profile Brief */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-bold text-slate-900">{selectedComplaint.vendor?.name}</span>
                <span className="text-slate-500 font-mono ml-2">({selectedComplaint.vendor?.vendorId})</span>
                <p className="text-slate-600 text-[11px]">Mobile: {selectedComplaint.vendor?.contactMobile} • Email: {selectedComplaint.vendor?.contactEmail}</p>
              </div>
              <div>
                {getPriorityBadge(selectedComplaint.priority)}
              </div>
            </div>

            {/* Subject and Description */}
            <div className="space-y-1">
              <h4 className="text-sm font-extrabold text-slate-900">{selectedComplaint.subject}</h4>
              <p className="text-xs text-slate-600 bg-blue-50/50 p-3 rounded-xl border border-blue-100 leading-relaxed">
                {selectedComplaint.description}
              </p>
            </div>

            {selectedComplaint.documents && (
              <div className="p-2 bg-slate-100 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5 text-slate-500" />
                <span>Attached Files: {selectedComplaint.documents}</span>
              </div>
            )}

            {/* Action Form */}
            <div className="space-y-3 pt-2 border-t border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">
                    Update Status
                  </label>
                  <Select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                  >
                    <option value="Submitted">Submitted</option>
                    <option value="Under Review">Under Review</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                  </Select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">
                    Assign to Officer
                  </label>
                  <Select
                    value={assignedOfficer}
                    onChange={(e) => setAssignedOfficer(e.target.value)}
                  >
                    <option value="Dr. Rajesh Sharma (TMC Admin)">Dr. Rajesh Sharma (TMC Admin)</option>
                    <option value="Anand V. (Ward Inspector)">Anand V. (Ward Inspector)</option>
                    <option value="Smt. Maya Pillai (TVC Secretary)">Smt. Maya Pillai (TVC Secretary)</option>
                    <option value="P. K. Venu (Enforcement Officer)">P. K. Venu (Enforcement Officer)</option>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">
                  Officer Reply / Direct Message to Vendor
                </label>
                <textarea
                  className="civic-input w-full p-3 text-xs rounded-xl border border-slate-300 focus:outline-none h-24"
                  placeholder="Enter your official response, instructions, or resolution details for the vendor..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setReplyText("Please upload updated Aadhaar/ID proof and clear photo of vending spot for further review.");
                  }}
                >
                  Request Additional Docs
                </Button>

                <div className="flex items-center space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSelectedComplaint(null)}
                  >
                    Cancel
                  </Button>

                  <Button
                    type="button"
                    variant="primary"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={updating}
                    onClick={() => handleUpdateComplaint("Resolved")}
                  >
                    Mark as Resolved
                  </Button>

                  <Button
                    type="button"
                    variant="primary"
                    disabled={updating}
                    onClick={() => handleUpdateComplaint()}
                    leftIcon={<Send className="w-3.5 h-3.5" />}
                  >
                    {updating ? "Saving..." : "Save & Notify Vendor"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
