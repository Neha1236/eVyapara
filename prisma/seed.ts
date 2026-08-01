import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding TMC Database with Demo Accounts...");

  // 1. Clean existing records
  await prisma.auditLog.deleteMany();
  await prisma.scoringRule.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.document.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.allocation.deleteMany();
  await prisma.application.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.otpVerification.deleteMany();
  await prisma.stall.deleteMany();
  await prisma.location.deleteMany();
  await prisma.zone.deleteMany();
  await prisma.market.deleteMany();
  await prisma.vendor.deleteMany();
  await prisma.user.deleteMany();

  // Seed Scoring Rules
  const scoringRules = [
    { key: "ward_congestion", name: "Ward Congestion & Traffic Density", weight: 30.0, category: "CAPACITY", description: "Evaluates spatial density and pedestrian bottleneck risks in requested TMC ward." },
    { key: "vendor_seniority", name: "Vendor Registration Seniority", weight: 25.0, category: "SENIORITY", description: "Points awarded for years of verified street vending operation under TMC regulation." },
    { key: "hygiene_compliance", name: "Food Safety & Waste Compliance", weight: 25.0, category: "COMPLIANCE", description: "Adherence to plastic bans, bio-waste disposal, and municipal hygiene standards." },
    { key: "risk_score", name: "Safety & Encroachment Risk", weight: 20.0, category: "RISK", description: "Inverse weighting based on compliance violations and risk score history." },
  ];
  for (const rule of scoringRules) {
    await prisma.scoringRule.create({ data: rule });
  }

  // Seed Audit Logs
  await prisma.auditLog.create({
    data: {
      action: "DATABASE_SEEDED",
      performedBy: "System Administrator",
      targetResource: "TMC Municipal Core DB",
      details: "Initial database seed populated with TMC markets, zones, scoring rules, and demo accounts.",
    },
  });

  // 2. Create Users (Admin & Vendors)
  const hashedAdminPassword = await bcrypt.hash("Admin123", 10);
  const hashedVendorPassword = await bcrypt.hash("vendor123", 10);

  const adminUser1 = await prisma.user.create({
    data: {
      email: "admin@tmc.gov.in",
      password: hashedAdminPassword,
      name: "Dr. Rajesh Sharma (TMC Admin)",
      role: "ADMIN",
      mobile: "+91 94470 00001",
    },
  });

  const adminUser2 = await prisma.user.create({
    data: {
      email: "admin@tmc.kerala.gov.in",
      password: hashedAdminPassword,
      name: "Dr. Rajesh Sharma (TMC Admin)",
      role: "ADMIN",
      mobile: "+91 94470 00001",
    },
  });

  const vendorUser1 = await prisma.user.create({
    data: {
      email: "suresh@tmc.kerala.gov.in",
      password: hashedVendorPassword,
      name: "K. Suresh Kumar",
      role: "VENDOR",
      mobile: "+91 98470 12345",
    },
  });

  // 3. Create Markets
  const markets = [
    { name: "Chalai Heritage Market", wardId: "w-39", wardName: "Chalai", wardNumber: 39 },
    { name: "Palayam Connemara Market", wardId: "w-26", wardName: "Palayam", wardNumber: 26 },
    { name: "East Fort Terminal Market", wardId: "w-38", wardName: "East Fort", wardNumber: 38 },
    { name: "Technopark Food Plaza", wardId: "w-1", wardName: "Kazhakoottam", wardNumber: 1 },
  ];
  for (const m of markets) {
    await prisma.market.create({ data: m });
  }

  // 4. Create TMC Zones
  const zonesData = [
    {
      zoneId: "z-chalai-central",
      zoneName: "Chalai Bazaar Heritage Vending Corridor",
      wardId: "w-39",
      wardName: "Chalai",
      wardNumber: 39,
      latitude: 8.4862,
      longitude: 76.9495,
      capacity: 120,
      occupied: 1,
      available: 119,
      footfall: "Very High",
      demandScore: 96,
      riskLevel: "Medium",
      status: "high_demand",
      allowedCategories: JSON.stringify(["Fresh Vegetables & Fruits", "Spices & Grocery", "Textiles & Garments", "Flowers & Puja Items"]),
      allowedTimings: "06:00 AM - 09:00 PM",
      dailyFeeINR: 150,
      description: "Historic commercial market corridor adjacent to Sree Padmanabhaswamy Temple entrance.",
    },
    {
      zoneId: "z-eastfort-plaza",
      zoneName: "East Fort Bus Terminal Square",
      wardId: "w-38",
      wardName: "East Fort",
      wardNumber: 38,
      latitude: 8.4827,
      longitude: 76.9472,
      capacity: 75,
      occupied: 0,
      available: 75,
      footfall: "Very High",
      demandScore: 94,
      riskLevel: "High",
      status: "available",
      allowedCategories: JSON.stringify(["Packaged Snacks & Beverages", "News & Books", "Handicrafts & Souvenirs"]),
      allowedTimings: "07:00 AM - 10:00 PM",
      dailyFeeINR: 180,
      description: "High traffic commuter node. Strict pedestrian safety clearance enforced.",
    },
    {
      zoneId: "z-palayam-connemara",
      zoneName: "Palayam Connemara Market Pedestrian Zone",
      wardId: "w-26",
      wardName: "Palayam",
      wardNumber: 26,
      latitude: 8.5015,
      longitude: 76.9512,
      capacity: 90,
      occupied: 0,
      available: 90,
      footfall: "High",
      demandScore: 88,
      riskLevel: "Low",
      status: "available",
      allowedCategories: JSON.stringify(["Fresh Fruits", "Organic Produce", "Street Food & Tea", "Books & Stationery"]),
      allowedTimings: "08:00 AM - 09:30 PM",
      dailyFeeINR: 120,
      description: "Dedicated civic market square near Saphalyam Complex & University College.",
    },
  ];

  const dbZones: Record<string, any> = {};
  for (const z of zonesData) {
    const createdZone = await prisma.zone.create({ data: z });
    dbZones[z.zoneId] = createdZone;
  }

  // 5. Create Intentional Demo Vendor: K. Suresh Kumar
  const vendor1 = await prisma.vendor.create({
    data: {
      userId: vendorUser1.id,
      vendorId: "TMC-VND-2026-042",
      name: "K. Suresh Kumar",
      legalName: "CloudScale Organic Produce",
      businessCategory: "Fresh Vegetables & Organic Produce",
      contactMobile: "+91 98470 12345",
      contactEmail: "suresh@tmc.kerala.gov.in",
      registrationStatus: "active",
      currentLocation: "Chalai Market, Ward 39",
      preferredWard: "Chalai",
      riskScore: 12.5,
      permitStatus: "valid",
      permitNumber: "TMC/VND/PERMIT/2026/0891",
      permitIssueDate: "2025-08-08",
      permitExpiryDate: "2026-08-08", // Expiration approaching in 7 days!
      annualFeeINR: 1800,
      qrCodeId: "QR-TMC-VND-042-2026",
      allocatedZoneId: dbZones["z-chalai-central"].id,
      allocatedZoneName: dbZones["z-chalai-central"].zoneName,
      allocatedSlotNumber: "Slot #B-14",
    },
  });

  // 6. Initial Applications
  await prisma.application.create({
    data: {
      appId: "APP-TMC-2026-081",
      vendorId: vendor1.id,
      requestedZoneId: dbZones["z-chalai-central"].id,
      requestedZoneName: dbZones["z-chalai-central"].zoneName,
      wardName: "Chalai (Ward 39)",
      title: "Annual Heritage Market Spot Allocation Request",
      status: "APPROVED",
      assignedSlot: "Slot #B-14",
      submittedDate: "10-Jan-2026",
      comments: "Approved by TMC Town Vending Committee.",
    },
  });

  // 7. Initial Allocations
  await prisma.allocation.create({
    data: {
      allocationId: "ALC-TMC-2026-01",
      vendorId: vendor1.id,
      zoneId: dbZones["z-chalai-central"].id,
      allocationScore: 94,
      reasons: JSON.stringify([
        "Extremely high customer footfall for fresh organic produce",
        "Valid annual TMC street vendor permit",
        "Low compliance risk profile (12.5 score)",
      ]),
      status: "allocated",
      allocationDate: "15-Jan-2026",
      slotNumber: "Slot #B-14",
      allocatedBy: "TMC Town Vending Committee",
    },
  });

  // 8. Seed Sample Complaints
  await prisma.complaint.create({
    data: {
      complaintId: "CMP-TMC-2026-001",
      vendorId: vendor1.id,
      category: "Spot Allocation",
      subject: "Stall Lighting & Waste Bin Request near Slot #B-14",
      description: "Requesting additional solar lighting near Chalai Entrance Gate and bio-waste collection bin near Slot #B-14.",
      status: "Under Review",
      priority: "Medium",
      assignedTo: "Anand V. (Ward Officer)",
      wardName: "Chalai (Ward 39)",
      officerReply: "Inspection scheduled for tomorrow morning by Ward Inspector.",
    },
  });

  // 9. Initial Notifications
  await prisma.notification.create({
    data: {
      userId: vendorUser1.id,
      vendorId: vendor1.id,
      title: "Permit Renewal Reminder",
      content: "Your Street Vendor Permit expires in 7 days. Please renew it to continue operating legally.",
      severity: "warning",
    },
  });

  console.log("Database successfully seeded with admin@tmc.gov.in / Admin123 and suresh@tmc.kerala.gov.in / vendor123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
