import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const complaint = await prisma.complaint.findUnique({
      where: { id: params.id },
      include: { vendor: { include: { user: true } } },
    });

    if (!complaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, complaint });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch complaint", details: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { status, officerReply, assignedTo, priority } = body;

    const existing = await prisma.complaint.findUnique({
      where: { id: params.id },
      include: { vendor: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (officerReply) updateData.officerReply = officerReply;
    if (assignedTo) updateData.assignedTo = assignedTo;
    if (priority) updateData.priority = priority;

    const updated = await prisma.complaint.update({
      where: { id: params.id },
      data: updateData,
      include: { vendor: true },
    });

    // Notify vendor in real time
    if (existing.vendor) {
      let severity = "info";
      if (status === "Resolved") severity = "success";
      if (status === "Rejected") severity = "danger";
      if (status === "In Progress" || status === "Under Review") severity = "warning";

      const contentText = officerReply
        ? `Status: ${updated.status}. Official Note: "${officerReply}"`
        : `Your complaint #${updated.complaintId} status was updated to ${updated.status}.`;

      await prisma.notification.create({
        data: {
          vendorId: existing.vendor.id,
          userId: existing.vendor.userId,
          title: `Complaint #${updated.complaintId} Updated`,
          content: contentText,
          severity,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Complaint updated successfully",
      complaint: updated,
    });
  } catch (error: any) {
    console.error("PATCH /api/complaints/[id] error:", error);
    return NextResponse.json({ error: "Failed to update complaint", details: error.message }, { status: 500 });
  }
}
