import { NextResponse } from "next/server";
import { contractService } from "@/lib/services/dbServices";

export async function GET() {
  try {
    const contracts = await contractService.getContracts();
    return NextResponse.json({ success: true, contracts });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch contracts", details: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { vendorId, zoneId, startDate, endDate, annualFeeINR, terms } = body;

    if (!vendorId) {
      return NextResponse.json({ error: "Vendor ID is required" }, { status: 400 });
    }

    const contract = await contractService.createContract({
      vendorId,
      zoneId,
      startDate: startDate || new Date().toISOString().split("T")[0],
      endDate: endDate || "2026-12-31",
      annualFeeINR: Number(annualFeeINR) || 1800,
      terms,
    });

    return NextResponse.json({ success: true, contract }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to create contract", details: error.message }, { status: 500 });
  }
}
