import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { paymentService } from "@/lib/services/dbServices";

// GET /api/payments - List all payments
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const vendorId = searchParams.get("vendorId");
    const payments = await paymentService.getPayments(vendorId || undefined);
    return NextResponse.json({ success: true, payments });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch payments", details: error.message }, { status: 500 });
  }
}

// POST /api/payments - Record vendor payment transaction and log audit trail
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { vendorId, amountINR, paymentType, paymentMethod } = body;

    if (!vendorId || !amountINR) {
      return NextResponse.json({ error: "Vendor ID and amount are required" }, { status: 400 });
    }

    const payment = await paymentService.createPayment({
      vendorId,
      amountINR,
      paymentType,
      paymentMethod,
    });

    return NextResponse.json({ success: true, payment }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to process payment", details: error.message }, { status: 500 });
  }
}
