import { prisma } from "@/lib/db/prisma";

// ==========================================
// 1. Dashboard Stats Service
// ==========================================
export const statsService = {
  async getDashboardStats() {
    const [
      totalVendors,
      pendingApplications,
      approvedApplications,
      rejectedApplications,
      allocatedStalls,
      zones,
      payments,
    ] = await Promise.all([
      prisma.vendor.count(),
      prisma.application.count({
        where: { status: { in: ["SUBMITTED", "IN_REVIEW"] } },
      }),
      prisma.application.count({
        where: { status: "APPROVED" },
      }),
      prisma.application.count({
        where: { status: "REJECTED" },
      }),
      prisma.allocation.count({
        where: { status: "allocated" },
      }),
      prisma.zone.findMany({
        select: { available: true, capacity: true, occupied: true },
      }),
      prisma.payment.aggregate({
        _sum: { amountINR: true },
      }),
    ]);

    const availableStalls = zones.reduce((acc, z) => acc + (z.available || 0), 0);
    const revenueCollected = payments._sum.amountINR || 0;

    return {
      totalVendors,
      pendingApplications,
      approvedApplications,
      rejectedApplications,
      allocatedStalls,
      availableStalls,
      monthlyCollectionINR: revenueCollected,
    };
  },
};

// ==========================================
// 2. Vendor Service (CRUD & RBAC)
// ==========================================
export const vendorService = {
  async getAllVendors() {
    return prisma.vendor.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, email: true, name: true, role: true } },
        applications: true,
        allocations: true,
        payments: true,
        documents: true,
      },
    });
  },

  async getVendorById(id: string) {
    return prisma.vendor.findFirst({
      where: {
        OR: [{ id }, { vendorId: id }, { userId: id }],
      },
      include: {
        user: { select: { id: true, email: true, name: true, role: true } },
        applications: true,
        allocations: true,
        payments: true,
        documents: true,
      },
    });
  },

  async createVendor(data: {
    name: string;
    legalName?: string;
    businessCategory: string;
    contactMobile: string;
    contactEmail: string;
    currentLocation?: string;
    preferredWard?: string;
    annualFeeINR?: number;
    registrationStatus?: string;
    riskScore?: number;
    userId?: string;
  }) {
    const count = await prisma.vendor.count();
    const vendorId = `TMC-VND-2026-${String(count + 101).padStart(3, "0")}`;
    const permitNumber = `TMC/VND/PERMIT/2026/${String(count + 600).padStart(4, "0")}`;

    return prisma.vendor.create({
      data: {
        vendorId,
        name: data.name.trim(),
        legalName: data.legalName?.trim() || data.name.trim(),
        businessCategory: data.businessCategory || "General Retail & Produce",
        contactMobile: data.contactMobile.trim(),
        contactEmail: data.contactEmail.trim(),
        currentLocation: data.currentLocation || "Thiruvananthapuram Municipal Area",
        preferredWard: data.preferredWard || "Chalai",
        riskScore: data.riskScore !== undefined ? Number(data.riskScore) : 15.0,
        permitStatus: "valid",
        permitNumber,
        permitExpiryDate: "31-Dec-2026",
        annualFeeINR: data.annualFeeINR !== undefined ? Number(data.annualFeeINR) : 1800,
        qrCodeId: `QR-${vendorId}-2026`,
        userId: data.userId || undefined,
        registrationStatus: data.registrationStatus || "active",
      },
    });
  },

  async updateVendor(id: string, data: Partial<any>) {
    const existing = await prisma.vendor.findFirst({
      where: { OR: [{ id }, { vendorId: id }] },
    });
    if (!existing) throw new Error("Vendor not found");

    return prisma.vendor.update({
      where: { id: existing.id },
      data: {
        name: data.name !== undefined ? String(data.name).trim() : undefined,
        legalName: data.legalName !== undefined ? String(data.legalName).trim() : undefined,
        businessCategory: data.businessCategory,
        contactMobile: data.contactMobile,
        contactEmail: data.contactEmail,
        currentLocation: data.currentLocation,
        preferredWard: data.preferredWard,
        registrationStatus: data.registrationStatus,
        permitStatus: data.permitStatus,
        riskScore: data.riskScore !== undefined ? Number(data.riskScore) : undefined,
        annualFeeINR: data.annualFeeINR !== undefined ? Number(data.annualFeeINR) : undefined,
        allocatedZoneId: data.allocatedZoneId,
        allocatedZoneName: data.allocatedZoneName,
        allocatedSlotNumber: data.allocatedSlotNumber,
      },
    });
  },

  async deleteVendor(id: string) {
    const existing = await prisma.vendor.findFirst({
      where: { OR: [{ id }, { vendorId: id }] },
    });
    if (!existing) throw new Error("Vendor not found");

    return prisma.vendor.delete({
      where: { id: existing.id },
    });
  },
};

// ==========================================
// 3. Allocation Service (Double Allocation Prevention)
// ==========================================
export const allocationService = {
  async getAllocations() {
    return prisma.allocation.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        vendor: true,
        zone: true,
        stall: true,
      },
    });
  },

  async createAllocation(params: {
    vendorId: string;
    zoneId: string;
    slotNumber?: string;
    allocationScore?: number;
    reasons?: string[] | string;
    allocatedBy?: string;
  }) {
    const { vendorId, zoneId, slotNumber, allocationScore, reasons, allocatedBy } = params;

    // Resolve vendor
    const vendor = await prisma.vendor.findFirst({
      where: { OR: [{ id: vendorId }, { vendorId }] },
    });
    if (!vendor) throw new Error("Vendor not found");

    // Resolve zone
    const zone = await prisma.zone.findFirst({
      where: { OR: [{ id: zoneId }, { zoneId }] },
    });
    if (!zone) throw new Error("Zone not found");

    const targetSlot =
      slotNumber ||
      `Slot #${zone.wardName.substring(0, 1).toUpperCase()}-${Math.floor(Math.random() * 30) + 1}`;

    // Perform atomic transaction with Double Allocation Prevention check
    return prisma.$transaction(async (tx) => {
      // 1. Check if slot is already occupied
      const existingStall = await tx.stall.findUnique({
        where: { stallNumber: targetSlot },
      });

      if (existingStall && existingStall.status === "OCCUPIED" && existingStall.allocatedToVendorId !== vendor.id) {
        throw new Error(`Double Allocation Error: Slot "${targetSlot}" is already occupied by another vendor.`);
      }

      // 2. Upsert Stall record as OCCUPIED
      const stall = await tx.stall.upsert({
        where: { stallNumber: targetSlot },
        update: {
          status: "OCCUPIED",
          allocatedToVendorId: vendor.id,
          zoneId: zone.id,
        },
        create: {
          stallNumber: targetSlot,
          zoneId: zone.id,
          status: "OCCUPIED",
          allocatedToVendorId: vendor.id,
        },
      });

      // 3. Increment Zone Occupancy
      const newOccupied = zone.occupied + 1;
      const newAvailable = Math.max(0, zone.capacity - newOccupied);
      await tx.zone.update({
        where: { id: zone.id },
        data: { occupied: newOccupied, available: newAvailable },
      });

      // 4. Update Vendor Allocation details
      await tx.vendor.update({
        where: { id: vendor.id },
        data: {
          allocatedZoneId: zone.id,
          allocatedZoneName: zone.zoneName,
          allocatedSlotNumber: targetSlot,
          permitStatus: "valid",
        },
      });

      // 5. Create Allocation Record
      const count = await tx.allocation.count();
      const allocationId = `ALC-TMC-2026-${String(count + 1).padStart(2, "0")}`;
      const allocation = await tx.allocation.create({
        data: {
          allocationId,
          vendorId: vendor.id,
          zoneId: zone.id,
          stallId: stall.id,
          allocationScore: allocationScore ? Number(allocationScore) : 90,
          reasons: typeof reasons === "string" ? reasons : JSON.stringify(reasons || ["Direct municipal spot allocation"]),
          status: "allocated",
          allocationDate: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
          slotNumber: targetSlot,
          allocatedBy: allocatedBy || "TMC Real-Time Allocation Engine",
        },
      });

      // 6. Create Vendor Notification
      await tx.notification.create({
        data: {
          vendorId: vendor.id,
          userId: vendor.userId || undefined,
          title: "Spot Allocation Completed",
          content: `You have been allocated to ${zone.zoneName} (${targetSlot}) permanently.`,
          severity: "success",
        },
      });

      return allocation;
    });
  },

  async revokeAllocation(allocationId: string, revokedBy?: string) {
    const allocation = await prisma.allocation.findFirst({
      where: { OR: [{ id: allocationId }, { allocationId }] },
      include: { vendor: true, zone: true, stall: true },
    });

    if (!allocation) throw new Error("Allocation record not found");

    return prisma.$transaction(async (tx) => {
      // 1. Mark Allocation as revoked
      const updatedAllocation = await tx.allocation.update({
        where: { id: allocation.id },
        data: { status: "revoked" },
      });

      // 2. Release Stall
      if (allocation.stallId) {
        await tx.stall.update({
          where: { id: allocation.stallId },
          data: { status: "AVAILABLE", allocatedToVendorId: null },
        });
      }

      // 3. Decrease Occupancy in Zone
      const newOccupied = Math.max(0, allocation.zone.occupied - 1);
      const newAvailable = Math.min(allocation.zone.capacity, allocation.zone.capacity - newOccupied);
      await tx.zone.update({
        where: { id: allocation.zone.id },
        data: { occupied: newOccupied, available: newAvailable },
      });

      // 4. Update Vendor Permit Status to unallocated
      await tx.vendor.update({
        where: { id: allocation.vendorId },
        data: {
          permitStatus: "not_applied",
          allocatedZoneId: null,
          allocatedZoneName: null,
          allocatedSlotNumber: null,
        },
      });

      // 5. Create Vendor Notification
      await tx.notification.create({
        data: {
          vendorId: allocation.vendorId,
          userId: allocation.vendor.userId || undefined,
          title: "Spot Allocation Revoked",
          content: `Your spot allocation (${allocation.slotNumber}) in ${allocation.zone.zoneName} has been revoked by TMC Admin.`,
          severity: "danger",
        },
      });

      // 6. Write Audit Log
      await tx.auditLog.create({
        data: {
          action: "ALLOCATION_REVOKED",
          performedBy: revokedBy || "TMC Admin Officer",
          targetResource: `Allocation ${allocation.allocationId}`,
          details: `Revoked allocation for Vendor ${allocation.vendor.name} (${allocation.vendor.vendorId}) at slot ${allocation.slotNumber}.`,
        },
      });

      return updatedAllocation;
    });
  },
};

// ==========================================
// ==========================================
// 4. Application Service
// ==========================================
export const applicationService = {
  async getApplications() {
    return prisma.application.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        vendor: true,
        zone: true,
        documents: true,
      },
    });
  },

  async getApplicationById(id: string) {
    return prisma.application.findUnique({
      where: { id },
      include: {
        vendor: true,
        zone: true,
        documents: true,
      },
    });
  },

  async createApplication(params: {
    vendorId: string;
    requestedZoneId?: string;
    requestedZoneName: string;
    wardName?: string;
    title?: string;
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
    documentIds?: string[];
  }) {
    const {
      vendorId,
      requestedZoneId,
      requestedZoneName,
      wardName,
      title,
      applicantName,
      applicantPhone,
      applicantEmail,
      aadhaarNumber,
      address,
      businessType,
      category,
      preferredWard,
      preferredLocation,
      stallSize,
      operatingHours,
      documentIds,
    } = params;

    const vendor = await prisma.vendor.findFirst({
      where: { OR: [{ id: vendorId }, { vendorId }] },
    });
    if (!vendor) throw new Error("Vendor not found");

    const count = await prisma.application.count();
    const appId = `APP-TMC-2026-${String(count + 101).padStart(3, "0")}`;

    const application = await prisma.application.create({
      data: {
        appId,
        vendorId: vendor.id,
        requestedZoneId: requestedZoneId || undefined,
        requestedZoneName,
        wardName: wardName || "TMC Ward",
        title: title || `Vendor Permit Application for ${requestedZoneName}`,
        status: "SUBMITTED",
        submittedDate: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        applicantName: applicantName || vendor.name,
        applicantPhone: applicantPhone || vendor.contactMobile,
        applicantEmail: applicantEmail || vendor.contactEmail,
        aadhaarNumber,
        address,
        businessType: businessType || "Stationary Vending Pod",
        category: category || vendor.businessCategory,
        preferredWard: preferredWard || vendor.preferredWard,
        preferredLocation,
        stallSize: stallSize || "6x4 ft Standard Pod",
        operatingHours: operatingHours || "07:00 AM - 09:00 PM",
      },
    });

    // Update vendor permitStatus to pending_review
    await prisma.vendor.update({
      where: { id: vendor.id },
      data: {
        permitStatus: "pending_review",
        businessCategory: category || vendor.businessCategory,
        preferredWard: preferredWard || vendor.preferredWard,
      },
    });

    // Connect uploaded documents to this application
    if (documentIds && documentIds.length > 0) {
      await prisma.document.updateMany({
        where: { id: { in: documentIds } },
        data: { applicationId: application.id },
      });
    }

    await prisma.notification.create({
      data: {
        vendorId: vendor.id,
        userId: vendor.userId || undefined,
        title: "Application Submitted - Pending Review",
        content: `Your vendor permit application ${appId} for ${requestedZoneName} has been submitted to TMC Town Vending Committee for officer review.`,
        severity: "info",
      },
    });

    return application;
  },

  async updateApplicationStatus(
    id: string,
    params: {
      status: "APPROVED" | "REJECTED" | "IN_REVIEW" | "REQUEST_CHANGES";
      comments?: string;
      assignedSlot?: string;
    }
  ) {
    const { status, comments, assignedSlot } = params;

    const app = await prisma.application.findUnique({
      where: { id },
      include: { vendor: true, zone: true, documents: true },
    });

    if (!app) throw new Error("Application not found");

    const updatedApp = await prisma.application.update({
      where: { id },
      data: {
        status,
        comments,
        assignedSlot: assignedSlot || (status === "APPROVED" ? `Slot #S-${Math.floor(Math.random() * 30) + 1}` : undefined),
      },
    });

    if (status === "APPROVED") {
      const slot = updatedApp.assignedSlot || "Slot #B-01";

      // 1. Generate unique Vendor ID if currently Pending Assignment
      let assignedVendorId = app.vendor.vendorId;
      if (
        !assignedVendorId ||
        assignedVendorId === "Pending Assignment" ||
        assignedVendorId === "Not Assigned Yet" ||
        !assignedVendorId.startsWith("TMC-VND-")
      ) {
        const assignedCount = await prisma.vendor.count({
          where: { vendorId: { startsWith: "TMC-VND-" } },
        });
        assignedVendorId = `TMC-VND-2026-${String(assignedCount + 101).padStart(3, "0")}`;
      }

      // 2. Auto-generate official permit details
      const vendorCount = await prisma.vendor.count();
      const generatedPermitNumber = `TMC/VND/PERMIT/2026/${String(vendorCount + 500).padStart(4, "0")}`;
      const generatedQrCodeId = `QR-${assignedVendorId}-2026`;
      const annualFeeINR = 1800;
      const permitExpiryDate = "31-Dec-2026";

      // 3. Perform Stall Allocation
      if (app.requestedZoneId) {
        await allocationService.createAllocation({
          vendorId: app.vendorId,
          zoneId: app.requestedZoneId,
          slotNumber: slot,
          allocationScore: 94,
          reasons: ["Approved by TMC Town Vending Committee"],
          allocatedBy: "TMC Municipal Admin Officer",
        });
      }

      // 4. Update Vendor with official permit credentials & assigned Vendor ID
      await prisma.vendor.update({
        where: { id: app.vendorId },
        data: {
          vendorId: assignedVendorId,
          permitStatus: "valid",
          permitNumber: generatedPermitNumber,
          permitExpiryDate,
          annualFeeINR,
          qrCodeId: generatedQrCodeId,
          allocatedSlotNumber: slot,
          allocatedZoneName: app.requestedZoneName,
        },
      });

      // 5. Update Document Verification Status
      await prisma.document.updateMany({
        where: { vendorId: app.vendorId },
        data: { status: "VERIFIED" },
      });

      // 6. Send Approval Notification with exact required text
      await prisma.notification.create({
        data: {
          vendorId: app.vendorId,
          userId: app.vendor.userId || undefined,
          title: "Vendor Permit Approved!",
          content: `Congratulations! Your Vendor Permit has been approved. Your TMC Vendor ID is ${assignedVendorId}.`,
          severity: "success",
        },
      });
    } else if (status === "REQUEST_CHANGES") {
      await prisma.vendor.update({
        where: { id: app.vendorId },
        data: { permitStatus: "pending_documents" },
      });

      await prisma.notification.create({
        data: {
          vendorId: app.vendorId,
          userId: app.vendor.userId || undefined,
          title: "Additional Information Requested",
          content: `TMC Officer review note for application ${app.appId}: ${comments || "Please re-upload required documents."}`,
          severity: "warning",
        },
      });
    } else if (status === "REJECTED") {
      await prisma.vendor.update({
        where: { id: app.vendorId },
        data: { permitStatus: "rejected" },
      });

      await prisma.notification.create({
        data: {
          vendorId: app.vendorId,
          userId: app.vendor.userId || undefined,
          title: "Application Rejected",
          content: `Application ${app.appId} for ${app.requestedZoneName} was rejected. Reason: ${comments || "Capacity constraint"}`,
          severity: "danger",
        },
      });
    }

    return updatedApp;
  },
};

// ==========================================
// 5. Zone Service
// ==========================================
export const zoneService = {
  async getZones() {
    return prisma.zone.findMany({
      orderBy: { zoneName: "asc" },
      include: { stalls: true },
    });
  },

  async updateZoneCapacity(id: string, params: { capacity: number; occupied: number }) {
    const zone = await prisma.zone.findFirst({
      where: { OR: [{ id }, { zoneId: id }] },
    });
    if (!zone) throw new Error("Zone not found");

    const capacity = Number(params.capacity);
    const occupied = Number(params.occupied);
    const available = Math.max(0, capacity - occupied);

    return prisma.zone.update({
      where: { id: zone.id },
      data: { capacity, occupied, available },
    });
  },
};

// ==========================================
// 6. Notification Service
// ==========================================
export const notificationService = {
  async getNotifications(params: { vendorId?: string; userId?: string }) {
    const where: any = {};
    if (params.vendorId) {
      const vendor = await prisma.vendor.findFirst({
        where: { OR: [{ id: params.vendorId }, { vendorId: params.vendorId }] },
      });
      where.OR = [{ vendorId: params.vendorId }, { vendorId: vendor?.id }];
    }
    if (params.userId) where.userId = params.userId;

    return prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
  },

  async createNotification(data: { userId?: string; vendorId?: string; title: string; content: string; severity?: string }) {
    return prisma.notification.create({
      data: {
        userId: data.userId,
        vendorId: data.vendorId,
        title: data.title,
        content: data.content,
        severity: data.severity || "info",
      },
    });
  },
};

// ==========================================
// 7. Contract Service
// ==========================================
export const contractService = {
  async getContracts() {
    return prisma.contract.findMany({
      orderBy: { createdAt: "desc" },
      include: { vendor: true, zone: true },
    });
  },

  async createContract(params: {
    vendorId: string;
    zoneId?: string;
    startDate: string;
    endDate: string;
    annualFeeINR: number;
    terms?: string;
  }) {
    const count = await prisma.contract.count();
    const contractId = `CNT-TMC-2026-${String(count + 101).padStart(3, "0")}`;

    const vendor = await prisma.vendor.findFirst({
      where: { OR: [{ id: params.vendorId }, { vendorId: params.vendorId }] },
    });
    if (!vendor) throw new Error("Vendor not found");

    return prisma.contract.create({
      data: {
        contractId,
        vendorId: vendor.id,
        zoneId: params.zoneId || vendor.allocatedZoneId || undefined,
        startDate: params.startDate,
        endDate: params.endDate,
        status: "ACTIVE",
        annualFeeINR: params.annualFeeINR,
        terms: params.terms || "Standard TMC Municipal Vending License Agreement 2026.",
      },
    });
  },
};

// ==========================================
// 8. Scoring Rules Service
// ==========================================
export const scoringService = {
  async getRules() {
    return prisma.scoringRule.findMany({
      orderBy: { category: "asc" },
    });
  },

  async updateRuleWeight(key: string, weight: number, updatedBy?: string) {
    const updated = await prisma.scoringRule.update({
      where: { key },
      data: { weight: Number(weight) },
    });

    await prisma.auditLog.create({
      data: {
        action: "SCORING_RULES_UPDATED",
        performedBy: updatedBy || "TMC Admin Officer",
        targetResource: `Rule ${key}`,
        details: `Updated scoring rule weight for ${key} to ${weight}%.`,
      },
    });

    return updated;
  },
};

// ==========================================
// 9. Payment Service
// ==========================================
export const paymentService = {
  async getPayments(vendorId?: string) {
    const where: any = {};
    if (vendorId) {
      const vendor = await prisma.vendor.findFirst({
        where: { OR: [{ id: vendorId }, { vendorId }] },
      });
      if (vendor) where.vendorId = vendor.id;
    }
    return prisma.payment.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
  },

  async createPayment(params: {
    vendorId: string;
    amountINR: number;
    paymentType?: string;
    paymentMethod?: string;
  }) {
    const vendor = await prisma.vendor.findFirst({
      where: { OR: [{ id: params.vendorId }, { vendorId: params.vendorId }] },
    });
    if (!vendor) throw new Error("Vendor not found");

    const count = await prisma.payment.count();
    const transactionId = `TXN-TMC-2026-${String(count + 901).padStart(3, "0")}`;
    const receiptNumber = `RCPT-2026-${String(count + 5000).padStart(5, "0")}`;
    const date = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

    const payment = await prisma.payment.create({
      data: {
        transactionId,
        vendorId: vendor.id,
        date,
        amountINR: Number(params.amountINR),
        status: "COMPLETED",
        paymentType: params.paymentType || "Annual Permit License Fee",
        receiptNumber,
        paymentMethod: params.paymentMethod || "UPI / NetBanking",
      },
    });

    // Update application stage if vendor has an application
    const app = await prisma.application.findFirst({
      where: { vendorId: vendor.id, status: "APPROVED" },
    });
    if (app) {
      await prisma.application.update({
        where: { id: app.id },
        data: { comments: `Payment Complete (${receiptNumber})` },
      });
    }

    // Write Audit Log
    await prisma.auditLog.create({
      data: {
        action: "PAYMENT_COMPLETED",
        performedBy: vendor.name,
        targetResource: `Transaction ${transactionId}`,
        details: `Completed payment of ${params.amountINR} INR for ${vendor.name} (${vendor.vendorId}). Receipt #${receiptNumber}.`,
      },
    });

    return payment;
  },
};

// ==========================================
// 10. Audit Log Service
// ==========================================
export const auditLogService = {
  async getLogs() {
    return prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  },

  async logAction(action: string, performedBy: string, targetResource: string, details: string) {
    return prisma.auditLog.create({
      data: {
        action,
        performedBy,
        targetResource,
        details,
      },
    });
  },
};
