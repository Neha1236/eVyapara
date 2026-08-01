import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { target, type } = body; // target = email or mobile, type = "email" | "sms"

    if (!target) {
      return NextResponse.json({ error: "Target address/mobile is required" }, { status: 400 });
    }

    const cleanTarget = target.trim();
    const isEmail = cleanTarget.includes("@");

    // 1. Validation checks
    if (isEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(cleanTarget)) {
        return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
      }
    } else {
      const phoneDigits = cleanTarget.replace(/\D/g, "");
      if (phoneDigits.length !== 10 && !cleanTarget.startsWith("+91")) {
        return NextResponse.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
      }
    }

    // 2. Account existence check
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: cleanTarget.toLowerCase() },
          { mobile: cleanTarget },
          { vendor: { contactEmail: cleanTarget.toLowerCase() } },
          { vendor: { contactMobile: cleanTarget } },
        ],
      },
      include: { vendor: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "No account found with the provided email/mobile number." },
        { status: 404 }
      );
    }

    // 3. Generate 6-digit OTP
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes validity

    // 4. Save/update OTP verification record
    await prisma.otpVerification.deleteMany({
      where: { target: cleanTarget },
    });

    await prisma.otpVerification.create({
      data: {
        target: cleanTarget,
        otp,
        attempts: 0,
        expiresAt,
      },
    });

    // 5. Simulated notification message
    const message = type === "sms"
      ? `✓ OTP sent to registered mobile ${user.mobile || cleanTarget} (Demo OTP: ${otp}).`
      : `✓ OTP sent to registered email ${user.email} (Demo OTP: ${otp}).`;

    return NextResponse.json({
      success: true,
      message,
      demoOtp: otp,
      target: cleanTarget,
      expiresInSeconds: 300,
    });
  } catch (error: any) {
    console.error("OTP send error:", error);
    return NextResponse.json({ error: "Failed to send OTP", details: error.message }, { status: 500 });
  }
}
