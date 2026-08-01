import { NextResponse } from "next/server";
import { allocationService } from "@/lib/services/dbServices";

// GET /api/allocations - List all allocations
export async function GET() {
  try {
    const allocations = await allocationService.getAllocations();
    return NextResponse.json({ success: true, allocations });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch allocations", details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/allocations - Perform & record vendor spot allocation with double allocation check
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { vendorId, zoneId, slotNumber, allocationScore, reasons, allocatedBy } = body;

    if (!vendorId || !zoneId) {
      return NextResponse.json(
        { error: "Vendor ID and Zone ID are required" },
        { status: 400 }
      );
    }

    const allocation = await allocationService.createAllocation({
      vendorId,
      zoneId,
      slotNumber,
      allocationScore,
      reasons,
      allocatedBy,
    });

    return NextResponse.json({ success: true, allocation }, { status: 201 });
  } catch (error: any) {
    const status = error.message?.includes("Double Allocation Error") ? 400 : 500;
    return NextResponse.json(
      { error: error.message || "Failed to process allocation" },
      { status }
    );
  }
}

// DELETE /api/allocations - Revoke an allocation
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Allocation ID is required" }, { status: 400 });
    }

    const revoked = await allocationService.revokeAllocation(id);
    return NextResponse.json({ success: true, allocation: revoked });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to revoke allocation", details: error.message },
      { status: 500 }
    );
  }
}
