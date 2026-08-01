import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

// GET /api/notifications
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const vendorId = searchParams.get("vendorId");
    const userId = searchParams.get("userId");
    const role = searchParams.get("role");

    const where: any = {};
    if (role === "admin") {
      where.OR = [{ vendorId: null }, { userId: null }];
    } else {
      if (vendorId) where.vendorId = vendorId;
      if (userId) where.userId = userId;
    }

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ success: true, notifications });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch notifications", details: error.message }, { status: 500 });
  }
}

// POST /api/notifications - Send notification
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, vendorId, title, content, severity } = body;

    const notification = await prisma.notification.create({
      data: {
        userId: userId || undefined,
        vendorId: vendorId || undefined,
        title,
        content,
        severity: severity || "info",
      },
    });

    return NextResponse.json({ success: true, notification }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to create notification", details: error.message }, { status: 500 });
  }
}
