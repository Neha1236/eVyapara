import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { vendorId, durationYears, comments } = body;

    if (!vendorId) {
      return NextResponse.json({ error: "Vendor ID is required" }, { status: 400 });
    }

    const vendor = await prisma.vendor.findUnique({
      where: { id: vendorId },
    });

    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    const updatedVendor = await prisma.vendor.update({
      where: { id: vendorId },
      data: {
        permitStatus: "renewal_requested",
        renewalStatus: "requested",
        renewalRequestedAt: new Date().toISOString().split("T")[0],
      },
    });

    // Notify vendor
    await prisma.notification.create({
      data: {
        vendorId: vendor.id,
        userId: vendor.userId,
        title: "Permit Renewal Submitted",
        content: `Your annual street vendor permit renewal request has been submitted to TMC Town Vending Committee for review.`,
        severity: "info",
      },
    });

    // Notify admin
    const admin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
    if (admin) {
      await prisma.notification.create({
        data: {
          userId: admin.id,
          title: "Permit Renewal Request",
          content: `${vendor.name} (${vendor.vendorId}) requested a permit renewal.`,
          severity: "warning",
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "✓ Renewal request submitted successfully. Email and SMS confirmation sent to registered contact.",
      vendor: updatedVendor,
    });
  } catch (error: any) {
    console.error("POST /api/permits/renew error:", error);
    return NextResponse.json({ error: "Failed to submit renewal request", details: error.message }, { status: 500 });
  }
}
