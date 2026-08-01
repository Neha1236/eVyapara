import { NextResponse } from "next/server";
import { scoringService } from "@/lib/services/dbServices";

export async function GET() {
  try {
    const rules = await scoringService.getRules();
    return NextResponse.json({ success: true, rules });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch scoring rules", details: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { key, weight } = body;

    if (!key || weight === undefined) {
      return NextResponse.json({ error: "Rule key and weight are required" }, { status: 400 });
    }

    const updated = await scoringService.updateRuleWeight(key, Number(weight));
    return NextResponse.json({ success: true, rule: updated });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to update scoring rule", details: error.message }, { status: 500 });
  }
}
