export interface TMCWard {
  wardNumber: number;
  name: string;
  code: string;
}

export interface TMCZone {
  id?: string;
  zoneId: string;
  zoneName: string;
  wardId: string;
  wardName: string;
  wardNumber: number;
  latitude: number;
  longitude: number;
  capacity: number;
  occupied: number;
  available: number;
  footfall: "Very High" | "High" | "Medium" | "Low";
  demandScore: number; // 0 - 100
  riskLevel: "Low" | "Medium" | "High" | "Critical";
  status: "available" | "moderate" | "high_demand" | "restricted" | "cluster";
  allowedCategories: string[];
  allowedTimings: string;
  dailyFeeINR: number;
  description: string;
}

export interface TMCVendor {
  id?: string;
  vendorId: string;
  name: string;
  legalName?: string;
  businessCategory: string;
  contactMobile: string;
  contactEmail: string;
  registrationStatus: "active" | "under_review" | "pending_documents" | "suspended";
  currentLocation: string;
  preferredWard?: string;
  riskScore: number;
  permitStatus: "valid" | "renewal_due" | "pending_approval" | "expired";
  permitNumber: string;
  permitExpiryDate: string;
  annualFeeINR: number;
  qrCodeId: string;
  allocatedZoneId?: string;
  allocatedZoneName?: string;
  allocatedSlotNumber?: string;
}

export interface TMCTransaction {
  transactionId: string;
  vendorId: string;
  date: string;
  amountINR: number;
  status: "COMPLETED" | "PENDING" | "FAILED";
  paymentType: string;
  receiptNumber: string;
  paymentMethod: string;
}

export interface TMCAllocation {
  allocationId: string;
  vendorId: string;
  vendorName: string;
  zoneId: string;
  zoneName: string;
  wardName: string;
  allocationScore: number;
  reasons: string[];
  status: "allocated" | "revoked" | "pending_review";
  allocationDate: string;
  slotNumber: string;
  allocatedBy: string;
}

export interface TMCLocationLandmark {
  id: string;
  locationName: string;
  wardName: string;
  latitude: number;
  longitude: number;
  locationType: string;
  footfallLevel: string;
}

export const tmcWardsData: TMCWard[] = [
  { wardNumber: 39, name: "Chalai", code: "TMC-W39" },
  { wardNumber: 38, name: "East Fort", code: "TMC-W38" },
  { wardNumber: 26, name: "Palayam", code: "TMC-W26" },
  { wardNumber: 25, name: "Thampanoor", code: "TMC-W25" },
  { wardNumber: 1, name: "Kazhakoottam", code: "TMC-W01" },
  { wardNumber: 15, name: "Kowdiar", code: "TMC-W15" },
  { wardNumber: 62, name: "Vizhinjam", code: "TMC-W62" },
  { wardNumber: 18, name: "Medical College", code: "TMC-W18" },
  { wardNumber: 45, name: "Shangumugham", code: "TMC-W45" },
];
