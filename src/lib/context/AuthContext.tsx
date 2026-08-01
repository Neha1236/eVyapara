"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type UserRole = "guest" | "vendor" | "municipal";

export interface VendorContextType {
  id: string;
  vendorId: string;
  name: string;
  category: string;
  businessCategory?: string;
  wardName: string;
  preferredWard?: string;
  contactEmail: string;
  contactMobile: string;
  status: string;
  permitStatus?: string;
  permitNumber?: string;
  permitIssueDate?: string;
  permitExpiryDate?: string;
  renewalStatus?: string;
  annualFeeINR?: number;
  qrCodeId?: string;
  allocatedZoneId?: string;
  allocatedZoneName?: string;
  allocatedSlotNumber?: string;
  riskScore?: number;
}

export interface UserContextType {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "VENDOR";
  mobile?: string;
}

export interface AuthContextType {
  role: UserRole;
  user: UserContextType | null;
  activeVendor: VendorContextType | null;
  loginAsMunicipal: () => void;
  loginAsVendor: (vendorProfile?: VendorContextType) => void;
  setUserSession: (userData: any) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  role: "guest",
  user: null,
  activeVendor: null,
  loginAsMunicipal: () => {},
  loginAsVendor: () => {},
  setUserSession: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>("guest");
  const [user, setUser] = useState<UserContextType | null>(null);
  const [activeVendor, setActiveVendor] = useState<VendorContextType | null>(null);

  // Restore session from localStorage on initial load
  useEffect(() => {
    try {
      const savedRole = localStorage.getItem("evyapara_role") as UserRole;
      const savedUser = localStorage.getItem("evyapara_user");
      const savedVendor = localStorage.getItem("evyapara_vendor");

      if (savedRole && savedUser) {
        setRole(savedRole);
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);

        if (savedVendor) {
          setActiveVendor(JSON.parse(savedVendor));
        } else if (parsedUser.vendor) {
          setActiveVendor(parsedUser.vendor);
        }
      }
    } catch {
      // Storage error handling
    }
  }, []);

  const setUserSession = (userData: any) => {
    if (!userData) return;
    const isMunicipal = userData.role === "ADMIN";
    const assignedRole: UserRole = isMunicipal ? "municipal" : "vendor";

    const userObj: UserContextType = {
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      mobile: userData.mobile,
    };

    let vendorObj: VendorContextType | null = null;

    if (userData.vendor) {
      vendorObj = userData.vendor;
    } else if (userData.role === "VENDOR") {
      vendorObj = {
        id: userData.id,
        vendorId: userData.vendorId || `TMC-VND-2026-${String(userData.id).substring(0, 4)}`,
        name: userData.name,
        category: "General Vending",
        businessCategory: "General Vending",
        wardName: "TMC Ward",
        preferredWard: "TMC Ward",
        contactEmail: userData.email,
        contactMobile: userData.mobile || "",
        status: "active",
        permitStatus: "not_applied",
      };
    }

    setRole(assignedRole);
    setUser(userObj);
    if (vendorObj) setActiveVendor(vendorObj);

    localStorage.setItem("evyapara_role", assignedRole);
    localStorage.setItem("evyapara_user", JSON.stringify(userObj));
    if (vendorObj) {
      localStorage.setItem("evyapara_vendor", JSON.stringify(vendorObj));
    }
  };

  const loginAsMunicipal = () => {
    const adminUser: UserContextType = {
      id: "admin-1",
      name: "Dr. Rajesh Sharma (TMC Admin)",
      email: "admin@tmc.gov.in",
      role: "ADMIN",
      mobile: "+91 94470 00001",
    };
    setUserSession(adminUser);
  };

  const loginAsVendor = (vendorProfile?: VendorContextType) => {
    if (vendorProfile) {
      const vendorUser: UserContextType = {
        id: vendorProfile.id,
        name: vendorProfile.name,
        email: vendorProfile.contactEmail,
        role: "VENDOR",
        mobile: vendorProfile.contactMobile,
      };
      setUserSession({ ...vendorUser, vendor: vendorProfile });
    }
  };

  const logout = () => {
    setRole("guest");
    setUser(null);
    setActiveVendor(null);
    localStorage.removeItem("evyapara_role");
    localStorage.removeItem("evyapara_user");
    localStorage.removeItem("evyapara_vendor");
    localStorage.removeItem("vendorai_role");
    localStorage.removeItem("vendorai_user");
    localStorage.removeItem("vendorai_vendor");
  };

  return (
    <AuthContext.Provider
      value={{
        role,
        user,
        activeVendor,
        loginAsMunicipal,
        loginAsVendor,
        setUserSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
