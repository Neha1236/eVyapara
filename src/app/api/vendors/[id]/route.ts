import { NextResponse } from "next/server";
import { vendorService } from "@/lib/services/dbServices";

// GET /api/vendors/[id]
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const vendor = await vendorService.getVendorById(params.id);

    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, vendor });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Error fetching vendor", details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/vendors/[id] - Edit Vendor Details
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const updatedVendor = await vendorService.updateVendor(params.id, body);

    return NextResponse.json({ success: true, vendor: updatedVendor });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to update vendor", details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/vendors/[id] - Delete Vendor Record
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await vendorService.deleteVendor(params.id);
    return NextResponse.json({
      success: true,
      message: "Vendor deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to delete vendor", details: error.message },
      { status: 500 }
    );
  }
}
