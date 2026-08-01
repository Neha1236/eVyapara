import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { applicationService } from "@/lib/services/dbServices";

// GET /api/applications - List applications with optional vendorId filter
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const vendorId = searchParams.get("vendorId");

    const where: any = {};
    if (vendorId) {
      where.OR = [
        { vendorId: vendorId },
        { vendor: { id: vendorId } },
        { vendor: { vendorId: vendorId } },
        { vendor: { userId: vendorId } },
      ];
    }

    const applications = await prisma.application.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        vendor: true,
        zone: true,
        documents: true,
      },
    });

    return NextResponse.json({ success: true, applications });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch applications", details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/applications - Create spot application
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { vendorId, requestedZoneId, requestedZoneName, wardName, title } = body;

    if (!vendorId || !requestedZoneName) {
      return NextResponse.json(
        { error: "Vendor and requested zone are required" },
        { status: 400 }
      );
    }

    const application = await applicationService.createApplication(body);

    return NextResponse.json({ success: true, application }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to submit application", details: error.message },
      { status: 500 }
    );
  }
}
