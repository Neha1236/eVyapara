import { NextResponse } from "next/server";
import { statsService } from "@/lib/services/dbServices";

export async function GET() {
  try {
    const stats = await statsService.getDashboardStats();
    return NextResponse.json({ success: true, stats });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch dashboard stats", details: error.message },
      { status: 500 }
    );
  }
}
