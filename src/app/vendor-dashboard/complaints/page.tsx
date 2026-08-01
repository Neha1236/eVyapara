"use client";

import React, { useState, useEffect } from "react";
import {
  MessageSquareWarning,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Upload,
  User,
  ShieldAlert,
  Search,
  Filter,
  Paperclip,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import { useAuth } from "@/lib/context/AuthContext";
import { useLanguage } from "@/lib/context/LanguageContext";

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
}

export default function VendorComplaintsPage() {
  const { activeVendor } = useAuth();
  const { t } = useLanguage();
  const [complaints, setComplaints] = useState<ComplaintItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  // Modal State
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<ComplaintItem | null>(null);

  // Form State
  const [category, setCategory] = useState("Spot Allocation");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [fileAttachment, setFileAttachment] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const fetchComplaints = async () => {
    try {
      const vId = activeVendor?.id || activeVendor?.vendorId;
      if (!vId) return;
      const res = await fetch(`/api/complaints?vendorId=${vId}`);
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

  // Initial load and 3-second real-time polling
  useEffect(() => {
    fetchComplaints();
    const interval = setInterval(fetchComplaints, 3000);
    return () => clearInterval(interval);
  }, [activeVendor?.id]);

  const handleSubmitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      setErrorMsg("Please fill in subject and description.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId: activeVendor?.id || activeVendor?.vendorId,
          category,
          subject,
          description,
          priority,
          documents: fileAttachment ? [fileAttachment] : undefined,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSuccessMsg(`✓ Complaint #${data.complaint.complaintId} submitted successfully!`);
        setSubject("");
        setDescription("");
        setFileAttachment(null);
        fetchComplaints();
        setTimeout(() => {
          setShowSubmitModal(false);
          setSuccessMsg("");
        }, 1500);
      } else {
        setErrorMsg(data.error || "Failed to submit complaint.");
      }
    } catch (err: any) {
      setErrorMsg("Network error submitting complaint.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredComplaints = complaints.filter((c) => {
    if (filterCategory !== "all" && c.category !== filterCategory) return false;
    if (filterStatus !== "all" && c.status !== filterStatus) return false;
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
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <MessageSquareWarning className="w-6 h-6 text-amber-400" />
            <h1 className="text-2xl font-black tracking-tight font-display">
              Vendor Grievance & Complaint Portal
            </h1>
          </div>
          <p className="text-xs text-blue-100 font-medium">
            Lodge complaints regarding spot allocation, permits, harassment, or infrastructure issues directly with TMC Municipal Authority.
          </p>
        </div>
        <Button
          variant="secondary"
          className="bg-white text-blue-900 hover:bg-blue-50 font-bold shadow-xs shrink-0"
          onClick={() => setShowSubmitModal(true)}
          leftIcon={<Plus className="w-4 h-4 text-blue-700" />}
        >
          Lodge New Complaint
        </Button>
      </div>

      {/* Stats Quick Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 border-l-4 border-l-blue-600 space-y-1">
          <p className="text-xs font-semibold text-slate-500">Total Grievances</p>
          <p className="text-2xl font-black text-slate-900">{complaints.length}</p>
        </Card>
        <Card className="p-4 border-l-4 border-l-amber-500 space-y-1">
          <p className="text-xs font-semibold text-slate-500">In Progress / Review</p>
          <p className="text-2xl font-black text-amber-600">
            {complaints.filter((c) => c.status === "Under Review" || c.status === "In Progress" || c.status === "Submitted").length}
          </p>
        </Card>
        <Card className="p-4 border-l-4 border-l-emerald-600 space-y-1">
          <p className="text-xs font-semibold text-slate-500">Resolved</p>
          <p className="text-2xl font-black text-emerald-600">
            {complaints.filter((c) => c.status === "Resolved").length}
          </p>
        </Card>
        <Card className="p-4 border-l-4 border-l-rose-500 space-y-1">
          <p className="text-xs font-semibold text-slate-500">Rejected / Escalated</p>
          <p className="text-2xl font-black text-rose-600">
            {complaints.filter((c) => c.status === "Rejected").length}
          </p>
        </Card>
      </div>

      {/* Main Complaints List Card */}
      <Card className="p-6 space-y-4 border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Your Complaint History</h2>
            <p className="text-xs text-slate-500">Real-time status updates from TMC Ward Officers & Town Vending Committee.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              className="text-xs py-1.5"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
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
              <option value="all">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Under Review">Under Review</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-500 text-xs font-medium">Loading complaints...</div>
        ) : filteredComplaints.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <MessageSquareWarning className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No complaints found</p>
            <p className="text-xs text-slate-500">You haven't submitted any complaints under this filter.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSubmitModal(true)}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              Submit a Complaint
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Complaint ID</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted On</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredComplaints.map((c) => (
                  <TableRow key={c.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono font-bold text-blue-900 text-xs">
                      {c.complaintId}
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-slate-700">
                      {c.category}
                    </TableCell>
                    <TableCell className="text-xs font-medium text-slate-900 max-w-xs truncate">
                      {c.subject}
                    </TableCell>
                    <TableCell>{getPriorityBadge(c.priority)}</TableCell>
                    <TableCell>{getStatusBadge(c.status)}</TableCell>
                    <TableCell className="text-xs text-slate-500">
                      {new Date(c.submittedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedComplaint(c)}
                      >
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* Modal 1: Submit New Complaint */}
      <Modal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        title="Lodge New Complaint / Grievance"
      >
        <form onSubmit={handleSubmitComplaint} className="space-y-4 pt-2">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">
                Category <span className="text-rose-500">*</span>
              </label>
              <Select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="Permit">Permit</option>
                <option value="Spot Allocation">Spot Allocation</option>
                <option value="Payment">Payment</option>
                <option value="Harassment">Harassment</option>
                <option value="Technical Issue">Technical Issue</option>
                <option value="Renewal">Renewal</option>
                <option value="Other">Other</option>
              </Select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">
                Priority Level
              </label>
              <Select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </Select>
            </div>
          </div>

          <Input
            label="Subject Summary"
            placeholder="e.g. Spot allocation issue near Slot #B-14"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />

          <div>
            <label className="text-xs font-bold text-slate-700 mb-1 block">
              Detailed Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              className="civic-input w-full p-3 text-xs rounded-xl border border-slate-300 focus:outline-none h-28"
              placeholder="Provide complete details including location, dates, and background context..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          {/* Upload supporting documents */}
          <div>
            <label className="text-xs font-bold text-slate-700 mb-1 block">
              Upload Supporting Document / Image (Optional)
            </label>
            <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center bg-slate-50 hover:bg-slate-100 transition-colors">
              <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1" />
              <p className="text-xs font-semibold text-slate-700">Click to select photo or document</p>
              <p className="text-[10px] text-slate-500">Supports JPG, PNG, PDF (Max 5MB)</p>
              <input
                type="file"
                className="hidden"
                id="complaint-doc"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setFileAttachment(e.target.files[0].name);
                  }
                }}
              />
              <label
                htmlFor="complaint-doc"
                className="mt-2 inline-block px-3 py-1 bg-white border border-slate-300 text-xs font-bold text-slate-700 rounded-lg cursor-pointer hover:bg-slate-200"
              >
                Browse Files
              </label>
              {fileAttachment && (
                <div className="mt-2 text-xs font-bold text-emerald-700 flex items-center justify-center gap-1">
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>Attached: {fileAttachment}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-2 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowSubmitModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Complaint"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal 2: View Complaint Details & History */}
      {selectedComplaint && (
        <Modal
          isOpen={!!selectedComplaint}
          onClose={() => setSelectedComplaint(null)}
          title={`Complaint Details — #${selectedComplaint.complaintId}`}
        >
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-xs text-slate-500 font-semibold">Category: </span>
                <span className="text-xs font-bold text-slate-900">{selectedComplaint.category}</span>
              </div>
              <div className="flex items-center gap-2">
                {getPriorityBadge(selectedComplaint.priority)}
                {getStatusBadge(selectedComplaint.status)}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-extrabold text-slate-900">{selectedComplaint.subject}</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Submitted on {new Date(selectedComplaint.submittedAt).toLocaleString()} • Ward: {selectedComplaint.wardName || "TMC Ward"}
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800 leading-relaxed">
              <p className="font-semibold text-slate-600 mb-1">Description:</p>
              {selectedComplaint.description}
            </div>

            {/* Attached Documents */}
            {selectedComplaint.documents && (
              <div className="p-2.5 bg-blue-50 rounded-xl border border-blue-200 text-xs text-blue-900 flex items-center gap-2 font-semibold">
                <Paperclip className="w-4 h-4 text-blue-600" />
                <span>Attached Files: {selectedComplaint.documents}</span>
              </div>
            )}

            {/* Officer Reply & Notes */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <h5 className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                Municipal Officer Action & Response
              </h5>
              {selectedComplaint.officerReply ? (
                <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                    <span>Officer Response ({selectedComplaint.assignedTo || "TMC Authority"})</span>
                    <span className="text-[10px] text-amber-700">Real-time sync</span>
                  </div>
                  <p className="text-xs text-amber-950">{selectedComplaint.officerReply}</p>
                </div>
              ) : (
                <div className="p-3 bg-slate-100 rounded-xl text-xs text-slate-500 font-medium italic">
                  No response from municipal officer yet. Your complaint is queued for review by the ward officer.
                </div>
              )}
            </div>

            <div className="flex justify-end pt-3">
              <Button variant="outline" onClick={() => setSelectedComplaint(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
