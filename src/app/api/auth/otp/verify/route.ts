import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { target, otp } = body;

    if (!target || !otp) {
      return NextResponse.json({ error: "Target and OTP are required" }, { status: 400 });
    }

    const record = await prisma.otpVerification.findFirst({
      where: { target: target.trim() },
      orderBy: { createdAt: "desc" },
    });

    if (!record) {
      return NextResponse.json({ error: "Invalid OTP. Please request a new OTP." }, { status: 400 });
    }

    // Check maximum attempts limit (max 5)
    if (record.attempts >= 5) {
      return NextResponse.json(
        { error: "Too many attempts. Please request a new OTP." },
        { status: 429 }
      );
    }

    // Check expiration (5 minutes)
    if (new Date() > new Date(record.expiresAt)) {
      return NextResponse.json(
        { error: "OTP expired. Please request a new OTP." },
        { status: 400 }
      );
    }

    // Increment attempts
    await prisma.otpVerification.update({
      where: { id: record.id },
      data: { attempts: record.attempts + 1 },
    });

    // Check OTP match
    if (record.otp.trim() !== String(otp).trim()) {
      const remainingAttempts = 5 - (record.attempts + 1);
      return NextResponse.json(
        { error: `Invalid OTP. ${remainingAttempts} attempt(s) remaining.` },
        { status: 400 }
      );
    }

    // Cleanup OTP record on success
    await prisma.otpVerification.delete({
      where: { id: record.id },
    });

    return NextResponse.json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (error: any) {
    console.error("OTP verify error:", error);
    return NextResponse.json({ error: "OTP verification failed", details: error.message }, { status: 500 });
  }
}
