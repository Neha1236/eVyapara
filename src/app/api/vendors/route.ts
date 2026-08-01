import { NextResponse } from "next/server";
import { vendorService } from "@/lib/services/dbServices";

// GET /api/vendors - List all vendors
export async function GET() {
  try {
    const vendors = await vendorService.getAllVendors();
    return NextResponse.json({ success: true, vendors });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch vendors", details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/vendors - Create new vendor
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, legalName, businessCategory, contactMobile, contactEmail, currentLocation, preferredWard, annualFeeINR, registrationStatus, riskScore } = body;

    if (!name || !contactMobile || !contactEmail) {
      return NextResponse.json(
        { error: "Name, mobile, and email are required" },
        { status: 400 }
      );
    }

    const vendor = await vendorService.createVendor({
      name,
      legalName,
      businessCategory,
      contactMobile,
      contactEmail,
      currentLocation,
      preferredWard,
      annualFeeINR,
      registrationStatus,
      riskScore,
    });

    return NextResponse.json({ success: true, vendor }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to create vendor", details: error.message },
      { status: 500 }
    );
  }
}
