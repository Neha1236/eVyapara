import { NextResponse } from "next/server";
import { auditLogService } from "@/lib/services/dbServices";

export async function GET() {
  try {
    const logs = await auditLogService.getLogs();
    return NextResponse.json({ success: true, logs });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch audit logs", details: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, performedBy, targetResource, details } = body;

    if (!action || !performedBy) {
      return NextResponse.json({ error: "Action and performedBy are required" }, { status: 400 });
    }

    const log = await auditLogService.logAction(action, performedBy, targetResource || "System", details || "");
    return NextResponse.json({ success: true, log }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to create audit log", details: error.message }, { status: 500 });
  }
}
