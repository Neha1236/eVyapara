import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

// GET /api/locations
export async function GET() {
  try {
    const locations = await prisma.location.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ success: true, locations });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch locations", details: error.message }, { status: 500 });
  }
}

// POST /api/locations - Create landmark location
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { locationName, wardName, latitude, longitude, locationType, footfallLevel, accessibility, restrictions } = body;

    const count = await prisma.location.count();
    const locationId = `loc-${count + 1}`;

    const location = await prisma.location.create({
      data: {
        locationId,
        locationName,
        wardName,
        latitude: Number(latitude),
        longitude: Number(longitude),
        locationType: locationType || "Commercial Spot",
        footfallLevel: footfallLevel || "High",
        accessibility: accessibility || "Pedestrian Access",
        restrictions: restrictions || "Standard TMC Guidelines",
      },
    });

    return NextResponse.json({ success: true, location }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to create location", details: error.message }, { status: 500 });
  }
}
