import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const vendorId = formData.get("vendorId") as string;
    const docType = (formData.get("docType") as string) || "SUPPORTING_DOC"; // "AADHAAR", "PHOTO", "TRADE_LICENSE", "SUPPORTING_DOC"
    const applicationId = (formData.get("applicationId") as string) || undefined;

    if (!file || !vendorId) {
      return NextResponse.json({ error: "File and Vendor ID are required" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Ensure public/uploads directory exists
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });

    const fileExt = path.extname(file.name) || ".pdf";
    const fileName = `${docType.toLowerCase()}_${Date.now()}_${Math.floor(Math.random() * 1000)}${fileExt}`;
    const filePath = `/uploads/${fileName}`;
    const fullDiskPath = path.join(uploadsDir, fileName);

    await writeFile(fullDiskPath, buffer);

    // Resolve vendor UUID if vendorId is vendorId code
    const vendor = await prisma.vendor.findFirst({
      where: { OR: [{ id: vendorId }, { vendorId }] },
    });
    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    // Save Document entry in Database
    const document = await prisma.document.create({
      data: {
        vendorId: vendor.id,
        applicationId,
        docType,
        fileName: file.name,
        filePath,
        fileSize: file.size,
        status: "PENDING",
      },
    });

    // Check if vendor has an application awaiting correction (REQUEST_CHANGES)
    const pendingApp = await prisma.application.findFirst({
      where: { vendorId: vendor.id, status: "REQUEST_CHANGES" },
    });

    if (pendingApp) {
      // Revert application status to SUBMITTED for officer review
      await prisma.application.update({
        where: { id: pendingApp.id },
        data: {
          status: "SUBMITTED",
          comments: `Re-submitted with updated ${docType} document.`,
        },
      });

      await prisma.vendor.update({
        where: { id: vendor.id },
        data: { permitStatus: "pending_review" },
      });

      // Admin Notification
      await prisma.notification.create({
        data: {
          title: "Requested Documents Submitted",
          content: `Vendor ${vendor.name} (${vendor.vendorId}) re-uploaded requested ${docType} document for application ${pendingApp.appId}.`,
          severity: "info",
        },
      });

      // Audit Log
      await prisma.auditLog.create({
        data: {
          action: "APPLICATION_SUBMITTED",
          performedBy: vendor.name,
          targetResource: `Application ${pendingApp.appId}`,
          details: `Re-submitted application ${pendingApp.appId} with updated document ${file.name}.`,
        },
      });
    }

    return NextResponse.json({ success: true, document }, { status: 201 });
  } catch (error: any) {
    console.error("File upload error:", error);
    return NextResponse.json({ error: "Document upload failed", details: error.message }, { status: 500 });
  }
}
