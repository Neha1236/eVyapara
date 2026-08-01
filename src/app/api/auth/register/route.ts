import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, mobile, password, confirmPassword } = body;

    // 1. Missing Required Fields Validation
    if (!name?.trim() || !email?.trim() || !mobile?.trim() || !password) {
      return NextResponse.json({ error: "Please fill in all required fields." }, { status: 400 });
    }

    // 2. Email Format Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const cleanEmail = email.toLowerCase().trim();
    if (!emailRegex.test(cleanEmail)) {
      return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
    }

    // 3. Mobile Number Validation
    const cleanMobile = mobile.replace(/\D/g, "");
    if (cleanMobile.length !== 10) {
      return NextResponse.json({ error: "Invalid mobile number. Please enter a valid 10-digit number." }, { status: 400 });
    }

    // 4. Password Mismatch & Strength Validation
    if (password !== confirmPassword) {
      return NextResponse.json({ error: "Passwords do not match." }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters long." }, { status: 400 });
    }

    // 5. Check Duplicate Email
    const existingUserEmail = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existingUserEmail) {
      return NextResponse.json({ error: "Email address already registered." }, { status: 400 });
    }

    // 6. Check Duplicate Mobile
    const existingUserMobile = await prisma.user.findFirst({
      where: { mobile: cleanMobile },
    });

    if (existingUserMobile) {
      return NextResponse.json({ error: "Mobile number already registered." }, { status: 400 });
    }

    // 7. Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 8. Generate Unique Internal Pending Vendor ID (never collides with SQLite unique constraint)
    const tempVendorId = `TMC-UNASSIGNED-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // 9. Create User & Vendor Records
    const user = await prisma.user.create({
      data: {
        email: cleanEmail,
        password: hashedPassword,
        name: name.trim(),
        role: "VENDOR",
        mobile: cleanMobile,
        vendor: {
          create: {
            vendorId: tempVendorId,
            name: name.trim(),
            businessCategory: "General Vending",
            contactMobile: cleanMobile,
            contactEmail: cleanEmail,
            registrationStatus: "registered",
            currentLocation: "Thiruvananthapuram Municipal Area",
            preferredWard: "Unassigned",
            riskScore: 10.0,
            permitStatus: "not_applied",
            permitNumber: null,
            permitExpiryDate: null,
            annualFeeINR: 0,
            qrCodeId: null,
            allocatedZoneId: null,
            allocatedZoneName: null,
            allocatedSlotNumber: null,
          },
        },
      },
      include: {
        vendor: true,
      },
    });

    // 10. Create Welcome Notification
    if (user.vendor) {
      await prisma.notification.create({
        data: {
          userId: user.id,
          vendorId: user.vendor.id,
          title: "Registration Successful",
          content: `Welcome to eVyapara! Your account registration is complete. Official TMC Vendor ID will be assigned upon permit approval by Municipal Authority.`,
          severity: "info",
        },
      });
    }

    return NextResponse.json(
      {
        success: true,
        message: "Vendor account created successfully",
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          mobile: user.mobile,
          vendor: user.vendor,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("DETAILED SERVER REGISTRATION ERROR:", error);

    // Handle Prisma P2002 Unique Constraint Violation Errors
    if (error.code === "P2002") {
      const target = error.meta?.target || [];
      if (Array.isArray(target) && target.includes("email")) {
        return NextResponse.json({ error: "Email address already registered." }, { status: 400 });
      }
      if (Array.isArray(target) && target.includes("mobile")) {
        return NextResponse.json({ error: "Mobile number already registered." }, { status: 400 });
      }
      return NextResponse.json({ error: "Account with provided details already exists." }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Unable to create account. Please try again.", details: error.message },
      { status: 500 }
    );
  }
}
