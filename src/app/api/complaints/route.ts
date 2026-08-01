import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const vendorId = searchParams.get("vendorId");
    const category = searchParams.get("category");
    const wardName = searchParams.get("wardName");
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");

    const where: any = {};
    if (vendorId) where.vendorId = vendorId;
    if (category && category !== "all") where.category = category;
    if (wardName && wardName !== "all") where.wardName = { contains: wardName };
    if (status && status !== "all") where.status = status;
    if (priority && priority !== "all") where.priority = priority;

    const complaints = await prisma.complaint.findMany({
      where,
      include: {
        vendor: true,
      },
      orderBy: { submittedAt: "desc" },
    });

    return NextResponse.json({ success: true, complaints });
  } catch (error: any) {
    console.error("GET /api/complaints error:", error);
    return NextResponse.json({ error: "Failed to fetch complaints", details: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { vendorId, category, subject, description, priority, documents } = body;

    if (!vendorId || !category || !subject || !description) {
      return NextResponse.json({ error: "Vendor ID, category, subject, and description are required" }, { status: 400 });
    }

    const vendor = await prisma.vendor.findUnique({
      where: { id: vendorId },
      include: { user: true },
    });

    if (!vendor) {
      return NextResponse.json({ error: "Vendor record not found" }, { status: 404 });
    }

    // Auto-generate Complaint ID e.g. CMP-TMC-2026-001
    const count = await prisma.complaint.count();
    const complaintId = `CMP-TMC-2026-${String(count + 1).padStart(3, "0")}`;

    const complaint = await prisma.complaint.create({
      data: {
        complaintId,
        vendorId: vendor.id,
        category,
        subject: subject.trim(),
        description: description.trim(),
        priority: priority || "Medium",
        status: "Submitted",
        wardName: vendor.preferredWard || vendor.currentLocation || "TMC Area",
        documents: documents ? JSON.stringify(documents) : null,
      },
      include: {
        vendor: true,
      },
    });

    // Send notifications to vendor & municipal admin
    await prisma.notification.create({
      data: {
        vendorId: vendor.id,
        userId: vendor.userId,
        title: "Grievance Submitted Successfully",
        content: `Your complaint #${complaintId} (${category}) has been submitted to TMC Authority.`,
        severity: "info",
      },
    });

    // Find municipal admin users to notify
    const adminUser = await prisma.user.findFirst({
      where: { role: "ADMIN" },
    });

    if (adminUser) {
      await prisma.notification.create({
        data: {
          userId: adminUser.id,
          title: `New Vendor Complaint #${complaintId}`,
          content: `${vendor.name} submitted a ${category} complaint: "${subject}".`,
          severity: "warning",
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Complaint submitted successfully",
      complaint,
    });
  } catch (error: any) {
    console.error("POST /api/complaints error:", error);
    return NextResponse.json({ error: "Failed to submit complaint", details: error.message }, { status: 500 });
  }
}
