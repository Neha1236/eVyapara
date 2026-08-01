"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Search,
  SlidersHorizontal,
  Edit2,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { formatCurrency } from "@/lib/utils";
import { useLanguage } from "@/lib/context/LanguageContext";

interface VendorRecord {
  id: string;
  vendorId: string;
  name: string;
  legalName?: string;
  businessCategory: string;
  contactMobile: string;
  contactEmail: string;
  registrationStatus: string;
  currentLocation: string;
  preferredWard?: string;
  riskScore: number;
  permitStatus: string;
  permitNumber: string;
  permitExpiryDate: string;
  annualFeeINR: number;
  qrCodeId: string;
  allocatedZoneId?: string;
  allocatedZoneName?: string;
  allocatedSlotNumber?: string;
}

export default function VendorDirectoryPage() {
  const { t } = useLanguage();
  const [vendors, setVendors] = useState<VendorRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [isLoading, setIsLoading] = useState(true);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [activeEditVendor, setActiveEditVendor] = useState<VendorRecord | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    name: "",
    legalName: "",
    businessCategory: "Fresh Vegetables & Organic Produce",
    contactMobile: "",
    contactEmail: "",
    currentLocation: "Chalai Market, Ward 39",
    preferredWard: "Chalai",
    annualFeeINR: 1800,
    registrationStatus: "active",
    riskScore: 15.0,
  });

  const fetchVendors = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/vendors");
      const data = await res.json();
      if (data.success && data.vendors) {
        setVendors(data.vendors);
      }
    } catch (e) {
      console.error("Failed to fetch vendors from DB:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();

    const interval = setInterval(() => {
      fetchVendors();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/vendors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setIsAddModalOpen(false);
        alert(`Vendor "${formData.name}" created successfully!`);
        fetchVendors();
      } else {
        alert(`Error creating vendor: ${data.error || "Unknown error"}`);
      }
    } catch (err: any) {
      alert(`Error creating vendor: ${err.message}`);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEditVendor) return;

    try {
      const res = await fetch(`/api/vendors/${activeEditVendor.id || activeEditVendor.vendorId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setIsEditModalOpen(false);
        alert(`Vendor "${formData.name}" updated successfully.`);
        fetchVendors();
      } else {
        alert(`Error updating vendor: ${data.error}`);
      }
    } catch (err: any) {
      alert(`Error updating vendor: ${err.message}`);
    }
  };

  const handleDeleteSubmit = async () => {
    if (!activeEditVendor) return;
    try {
      const res = await fetch(`/api/vendors/${activeEditVendor.id || activeEditVendor.vendorId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setIsDeleteModalOpen(false);
        alert(`Vendor record deleted.`);
        fetchVendors();
      } else {
        alert(`Failed to delete vendor: ${data.error}`);
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const openEdit = (v: VendorRecord) => {
    setActiveEditVendor(v);
    setFormData({
      name: v.name,
      legalName: v.legalName || v.name,
      businessCategory: v.businessCategory,
      contactMobile: v.contactMobile,
      contactEmail: v.contactEmail,
      currentLocation: v.currentLocation,
      preferredWard: v.preferredWard || "Chalai",
      annualFeeINR: v.annualFeeINR,
      registrationStatus: v.registrationStatus,
      riskScore: v.riskScore,
    });
    setIsEditModalOpen(true);
  };

  const filteredVendors = vendors.filter((v) => {
    const matchesSearch =
      v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.businessCategory.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.vendorId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === "all" || v.permitStatus === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
            <span>Governance</span>
            <span>/</span>
            <span>Vendor Directory</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display mt-0.5">
            TMC Vendor Registry (CRUD Management)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Create, Edit, Delete, and monitor street vendor permits across Thiruvananthapuram Corporation using Prisma & SQLite.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button variant="outline" leftIcon={<SlidersHorizontal className="w-4 h-4" />}>
            Export Registry
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setFormData({
                name: "",
                legalName: "",
                businessCategory: "Fresh Vegetables & Organic Produce",
                contactMobile: "+91 ",
                contactEmail: "@gmail.com",
                currentLocation: "Chalai Market, Ward 39",
                preferredWard: "Chalai",
                annualFeeINR: 1800,
                registrationStatus: "active",
                riskScore: 15.0,
              });
              setIsAddModalOpen(true);
            }}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Register New Vendor
          </Button>
        </div>
      </div>

      {/* PERMIT RENEWAL REQUESTS SECTION */}
      {vendors.some((v: any) => v.permitStatus === "renewal_requested" || v.renewalStatus === "requested") && (
        <Card variant="yellow" className="p-5 border-2 border-amber-400 bg-amber-50 space-y-4 shadow-md">
          <div className="flex items-center justify-between border-b border-amber-200 pb-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 font-display">
                Pending Street Vendor Permit Renewal Requests
              </h3>
              <p className="text-xs text-slate-700">
                Action required by Town Vending Committee for street vendor permit extensions.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-500 text-slate-950 font-black text-xs">
              {vendors.filter((v: any) => v.permitStatus === "renewal_requested" || v.renewalStatus === "requested").length} Pending
            </span>
          </div>

          <div className="space-y-3">
            {vendors
              .filter((v: any) => v.permitStatus === "renewal_requested" || v.renewalStatus === "requested")
              .map((v: any) => (
                <div key={v.id} className="p-3.5 bg-white rounded-xl border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900 text-sm">{v.name}</span>
                      <span className="font-mono text-xs text-amber-900 font-bold">({v.vendorId && v.vendorId !== "Pending Assignment" ? v.vendorId : "Pending Assignment"})</span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Permit #: <strong>{v.permitNumber || v.vendorId}</strong> • Ward: {v.preferredWard || v.currentLocation}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Current Expiry: {v.permitExpiryDate || "08-Aug-2026"} • Mobile: {v.contactMobile}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                      onClick={async () => {
                        const res = await fetch("/api/permits/review", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ vendorId: v.id, action: "approve", extensionYears: 1 }),
                        });
                        const data = await res.json();
                        if (data.success) {
                          alert(`✓ Permit for ${v.name} renewed for 1 Year! Vendor notified.`);
                          fetchVendors();
                        }
                      }}
                    >
                      Approve Renewal
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      className="border-purple-300 text-purple-900 hover:bg-purple-50 font-bold"
                      onClick={async () => {
                        const comments = prompt("Enter requested documents notes for vendor:", "Please re-upload latest photo and Aadhaar ID");
                        if (comments !== null) {
                          const res = await fetch("/api/permits/review", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ vendorId: v.id, action: "request_docs", comments }),
                          });
                          const data = await res.json();
                          if (data.success) {
                            alert(`✓ Document request sent to ${v.name}.`);
                            fetchVendors();
                          }
                        }
                      }}
                    >
                      Request Docs
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      className="border-rose-300 text-rose-800 hover:bg-rose-50 font-bold"
                      onClick={async () => {
                        const comments = prompt("Enter rejection reason:", "Non-compliance with municipal zoning rules");
                        if (comments !== null) {
                          const res = await fetch("/api/permits/review", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ vendorId: v.id, action: "reject", comments }),
                          });
                          const data = await res.json();
                          if (data.success) {
                            alert(`Renewal rejected for ${v.name}.`);
                            fetchVendors();
                          }
                        }
                      }}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        </Card>
      )}

      {/* Filters & Status Tabs */}
      <Card variant="default" className="p-4 space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-1 p-1 bg-slate-100 rounded-xl border border-slate-200 w-full sm:w-auto overflow-x-auto">
            {[
              { label: t("vendors.allVendorsTab"), value: "all" },
              { label: t("vendors.approvedTab"), value: "valid" },
              { label: t("vendors.pendingTab"), value: "pending_review" },
              { label: t("vendors.notAppliedTab"), value: "not_applied" },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setSelectedStatus(tab.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                  selectedStatus === tab.value
                    ? "bg-white text-blue-700 shadow-xs border border-slate-200"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="w-full sm:w-80">
            <Input
              placeholder="Search by name, Vendor ID, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
        </div>
      </Card>

      {/* Vendor Table */}
      <Card variant="default" className="p-0 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vendor & ID</TableHead>
              <TableHead>Category & Ward</TableHead>
              <TableHead>Permit Status</TableHead>
              <TableHead>Allocated Spot</TableHead>
              <TableHead>Risk Score</TableHead>
              <TableHead>Annual Fee (₹)</TableHead>
              <TableHead className="text-right">CRUD Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-6 text-xs text-slate-500">
                  Loading vendors from database...
                </TableCell>
              </TableRow>
            ) : filteredVendors.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-6 text-xs text-slate-500">
                  No vendors found in database matching criteria.
                </TableCell>
              </TableRow>
            ) : (
              filteredVendors.map((vendor) => (
                <TableRow key={vendor.vendorId}>
                  <TableCell>
                    <div>
                      <p className="font-bold text-slate-900">{vendor.name}</p>
                      <p className="text-xs text-blue-600 font-bold">{vendor.vendorId && vendor.vendorId !== "Pending Assignment" ? vendor.vendorId : "Pending Assignment"}</p>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div>
                      <p className="text-xs font-semibold text-slate-800">{vendor.businessCategory}</p>
                      <p className="text-[11px] text-slate-500">{vendor.currentLocation}</p>
                    </div>
                  </TableCell>

                  <TableCell>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {vendor.permitStatus}
                    </span>
                  </TableCell>

                  <TableCell>
                    <span className="font-semibold text-slate-900">
                      {vendor.allocatedSlotNumber || "Unassigned"}
                    </span>
                  </TableCell>

                  <TableCell>
                    <span className="font-mono text-xs font-bold text-blue-700">
                      {vendor.riskScore} / 100
                    </span>
                  </TableCell>

                  <TableCell>
                    <span className="font-extrabold text-slate-900">
                      {formatCurrency(vendor.annualFeeINR)}
                    </span>
                  </TableCell>

                  <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(vendor)} title="Edit Vendor">
                      <Edit2 className="w-4 h-4 text-blue-600" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setActiveEditVendor(vendor);
                        setIsDeleteModalOpen(true);
                      }}
                      title="Delete Vendor"
                    >
                      <Trash2 className="w-4 h-4 text-rose-600" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* ADD VENDOR MODAL */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Create New TMC Vendor Record" maxWidth="lg">
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            <Input label="Business / Shop Name" value={formData.legalName} onChange={(e) => setFormData({ ...formData, legalName: e.target.value })} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Business Category"
              value={formData.businessCategory}
              onChange={(e) => setFormData({ ...formData, businessCategory: e.target.value })}
              options={[
                { label: "Fresh Vegetables & Organic Produce", value: "Fresh Vegetables & Organic Produce" },
                { label: "Textiles & Garments", value: "Textiles & Garments" },
                { label: "Artisanal Coffee & Fresh Snacks", value: "Artisanal Coffee & Fresh Snacks" },
              ]}
            />
            <Input label="Mobile Number" required value={formData.contactMobile} onChange={(e) => setFormData({ ...formData, contactMobile: e.target.value })} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Email Address" type="email" required value={formData.contactEmail} onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })} />
            <Input label="Annual Permit Fee (₹)" type="number" value={formData.annualFeeINR} onChange={(e) => setFormData({ ...formData, annualFeeINR: Number(e.target.value) })} />
          </div>

          <div className="pt-4 flex justify-end space-x-3 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Create Vendor</Button>
          </div>
        </form>
      </Modal>

      {/* EDIT VENDOR MODAL */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Vendor Information" maxWidth="lg">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Vendor Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            <Input label="Category" value={formData.businessCategory} onChange={(e) => setFormData({ ...formData, businessCategory: e.target.value })} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Mobile" value={formData.contactMobile} onChange={(e) => setFormData({ ...formData, contactMobile: e.target.value })} />
            <Input label="Email" value={formData.contactEmail} onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Annual Fee (₹)" type="number" value={formData.annualFeeINR} onChange={(e) => setFormData({ ...formData, annualFeeINR: Number(e.target.value) })} />
            <Input label="Risk Score (0-100)" type="number" value={formData.riskScore} onChange={(e) => setFormData({ ...formData, riskScore: Number(e.target.value) })} />
          </div>

          <div className="pt-4 flex justify-end space-x-3 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Changes</Button>
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Confirm Delete Vendor" maxWidth="md">
        <div className="space-y-4 text-slate-800">
          <p className="text-sm">
            Are you sure you want to permanently delete vendor <strong>{activeEditVendor?.name}</strong> ({activeEditVendor?.vendorId})?
          </p>
          <div className="pt-4 flex justify-end space-x-3 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDeleteSubmit}>Delete Permanently</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
