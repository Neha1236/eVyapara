import { NextResponse } from "next/server";
import { applicationService } from "@/lib/services/dbServices";

// PUT /api/applications/[id] - Approve or Reject Application
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { status, comments, assignedSlot } = body;

    const application = await applicationService.updateApplicationStatus(
      params.id,
      { status, comments, assignedSlot }
    );

    return NextResponse.json({ success: true, application });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to update application", details: error.message },
      { status: 500 }
    );
  }
}
