import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

// GET /api/zones/[id]
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const zone = await prisma.zone.findUnique({
      where: { id: params.id },
      include: { allocations: { include: { vendor: true } } },
    });
    if (!zone) return NextResponse.json({ error: "Zone not found" }, { status: 404 });
    return NextResponse.json({ success: true, zone });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch zone", details: error.message }, { status: 500 });
  }
}

// PUT /api/zones/[id] - Edit Zone details & occupancy
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();

    const capacity = body.capacity !== undefined ? Number(body.capacity) : undefined;
    const occupied = body.occupied !== undefined ? Number(body.occupied) : undefined;
    let available = undefined;

    if (capacity !== undefined && occupied !== undefined) {
      available = Math.max(0, capacity - occupied);
    }

    const updatedZone = await prisma.zone.update({
      where: { id: params.id },
      data: {
        zoneName: body.zoneName,
        capacity,
        occupied,
        available,
        footfall: body.footfall,
        demandScore: body.demandScore !== undefined ? Number(body.demandScore) : undefined,
        riskLevel: body.riskLevel,
        status: body.status,
        dailyFeeINR: body.dailyFeeINR !== undefined ? Number(body.dailyFeeINR) : undefined,
        allowedTimings: body.allowedTimings,
        description: body.description,
      },
    });

    return NextResponse.json({ success: true, zone: updatedZone });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to update zone", details: error.message }, { status: 500 });
  }
}

// DELETE /api/zones/[id]
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.zone.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true, message: "Zone deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to delete zone", details: error.message }, { status: 500 });
  }
}
