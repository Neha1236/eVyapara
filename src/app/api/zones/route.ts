import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

// GET /api/zones - List all vending zones
export async function GET() {
  try {
    const zones = await prisma.zone.findMany({
      orderBy: { wardNumber: "asc" },
      include: {
        allocations: {
          include: { vendor: true },
        },
      },
    });

    return NextResponse.json({ success: true, zones });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch zones", details: error.message }, { status: 500 });
  }
}

// POST /api/zones - Create new vending zone (Admin)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { zoneName, wardId, wardName, wardNumber, latitude, longitude, capacity, footfall, dailyFeeINR, description } = body;

    if (!zoneName || !wardName || !capacity) {
      return NextResponse.json({ error: "Zone name, ward, and capacity are required" }, { status: 400 });
    }

    const count = await prisma.zone.count();
    const zoneId = `z-${wardName.toLowerCase().replace(/\s+/g, "")}-${count + 1}`;

    const zone = await prisma.zone.create({
      data: {
        zoneId,
        zoneName,
        wardId: wardId || `w-${wardNumber || 1}`,
        wardName,
        wardNumber: wardNumber ? Number(wardNumber) : 1,
        latitude: latitude ? Number(latitude) : 8.5241,
        longitude: longitude ? Number(longitude) : 76.9366,
        capacity: Number(capacity),
        occupied: 0,
        available: Number(capacity),
        footfall: footfall || "High",
        demandScore: 85,
        riskLevel: "Low",
        status: "available",
        allowedCategories: JSON.stringify(["Fresh Produce", "Snacks", "Textiles", "General"]),
        allowedTimings: "07:00 AM - 09:00 PM",
        dailyFeeINR: dailyFeeINR ? Number(dailyFeeINR) : 120,
        description: description || "New TMC Vending Pod Zone",
      },
    });

    return NextResponse.json({ success: true, zone }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to create zone", details: error.message }, { status: 500 });
  }
}
