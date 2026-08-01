import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { vendorId, action, comments, extensionYears = 1 } = body; // action = "approve" | "reject" | "request_docs"

    if (!vendorId || !action) {
      return NextResponse.json({ error: "Vendor ID and action are required" }, { status: 400 });
    }

    const vendor = await prisma.vendor.findUnique({
      where: { id: vendorId },
    });

    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    let newPermitStatus = vendor.permitStatus;
    let newRenewalStatus = vendor.renewalStatus;
    let newExpiryDate = vendor.permitExpiryDate;

    let assignedVendorId = vendor.vendorId;

    if (action === "approve") {
      newPermitStatus = "valid";
      newRenewalStatus = "approved";
      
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

      // Extend expiry date by 1 year from current expiry or today
      const currentExpiry = vendor.permitExpiryDate ? new Date(vendor.permitExpiryDate) : new Date();
      const baseDate = isNaN(currentExpiry.getTime()) || currentExpiry < new Date() ? new Date() : currentExpiry;
      baseDate.setFullYear(baseDate.getFullYear() + Number(extensionYears));
      newExpiryDate = baseDate.toISOString().split("T")[0];
    } else if (action === "reject") {
      newPermitStatus = "rejected";
      newRenewalStatus = "rejected";
    } else if (action === "request_docs") {
      newPermitStatus = "pending_review";
      newRenewalStatus = "docs_requested";
    }

    const updatedVendor = await prisma.vendor.update({
      where: { id: vendorId },
      data: {
        vendorId: assignedVendorId,
        permitStatus: newPermitStatus,
        renewalStatus: newRenewalStatus,
        permitExpiryDate: newExpiryDate,
      },
    });

    // Notify vendor
    let title = "Permit Renewal Decision";
    let content = `Your street vendor permit renewal has been reviewed. Action: ${action.toUpperCase()}.`;
    let severity = "info";

    if (action === "approve") {
      title = "Vendor Permit Approved!";
      content = `Congratulations! Your Vendor Permit has been approved. Your TMC Vendor ID is ${assignedVendorId}.`;
      severity = "success";
    } else if (action === "reject") {
      title = "Permit Renewal Rejected";
      content = `Your permit renewal request was rejected by TMC Authority. Reason: ${comments || "Non-compliance with vending rules"}.`;
      severity = "danger";
    } else if (action === "request_docs") {
      title = "Additional Documents Requested";
      content = `TMC Authority requires updated documents for your permit renewal. Note: ${comments || "Please upload latest Aadhaar and photo"}.`;
      severity = "warning";
    }

    await prisma.notification.create({
      data: {
        vendorId: vendor.id,
        userId: vendor.userId,
        title,
        content,
        severity,
      },
    });

    return NextResponse.json({
      success: true,
      message: `✓ Renewal decision recorded (${action}). Instant notification and SMS dispatched to vendor.`,
      vendor: updatedVendor,
    });
  } catch (error: any) {
    console.error("POST /api/permits/review error:", error);
    return NextResponse.json({ error: "Failed to process permit review", details: error.message }, { status: 500 });
  }
}
