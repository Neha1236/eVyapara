"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type Language = "en" | "ml";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, fallback?: string) => string;
}

const translations: Record<string, Record<Language, string>> = {
  // Navigation & Headers
  "nav.executiveDashboard": { en: "Executive Dashboard", ml: "എക്സിക്യൂട്ടീവ് ഡാഷ്ബോർഡ്" },
  "nav.vendorDirectory": { en: "Vendor Directory", ml: "വ്യാപാരി ലിസ്റ്റ്" },
  "nav.realTimeAllocation": { en: "Real-Time Allocation", ml: "സ്ഥലം അനുവദിക്കൽ" },
  "nav.complaintManagement": { en: "Complaint Management", ml: "പരാതി പരിഹാരം" },
  "nav.tmcInteractiveMap": { en: "TMC Interactive Map", ml: "നഗരസഭ ഭൂപടം" },
  "nav.zoneAnalytics": { en: "Zone Analytics", ml: "മേഖലാ വിവരങ്ങൾ" },
  "nav.riskAssessments": { en: "Risk Assessments", ml: "വിലയിരുത്തലുകൾ" },
  "nav.contractPipeline": { en: "Contract AI Pipeline", ml: "കരാർ വിവരങ്ങൾ" },
  "nav.scoringRulesConfig": { en: "Scoring Rules Config", ml: "സ്കോറിംഗ് ക്രമീകരണങ്ങൾ" },
  "nav.vendorDashboard": { en: "Vendor Dashboard", ml: "വ്യാപാരി ഡാഷ്ബോർഡ്" },
  "nav.myAllocation": { en: "My Allocation", ml: "അനുവദിച്ച സ്ഥലം" },
  "nav.findBestLocation": { en: "Find Best Location", ml: "കച്ചവട സ്ഥലം കണ്ടെത്തുക" },
  "nav.applicationStatus": { en: "Application Status", ml: "അപേക്ഷാ വിവരങ്ങൾ" },
  "nav.complaintsGrievances": { en: "Complaints & Grievances", ml: "പരാതികളും സഹായവും" },
  "nav.paymentsReceipts": { en: "Payments & Receipts", ml: "ഫീസ് & രസീതുകൾ" },
  "nav.notifications": { en: "Notifications", ml: "അറിയിപ്പുകൾ" },

  // Portal Branding & Taglines
  "portal.title": { en: "Thiruvananthapuram Municipal Corporation", ml: "തിരുവനന്തപുരം നഗരസഭ" },
  "portal.sub": { en: "Smart Street Vendor Management System", ml: "സ്ട്രീറ്റ് വെൻഡർ മാനേജ്മെന്റ് സിസ്റ്റം" },
  "vendor.portal": { en: "Street Vendor Portal", ml: "വ്യാപാരി പോർട്ടൽ" },
  "admin.portal": { en: "Municipal Administration Portal", ml: "മുൻസിപ്പൽ അഡ്മിനിസ്ട്രേഷൻ പോർട്ടൽ" },
  "portal.tag": { en: "TMC Portal", ml: "ടി.എം.സി പോർട്ടൽ" },
  "portal.kerala": { en: "TMC Kerala", ml: "ടി.എം.സി കേരളം" },
  "sidebar.roleMunicipal": { en: "TMC Authority", ml: "തിരുവനന്തപുരം നഗരസഭ" },
  "sidebar.roleVendor": { en: "Street Vendor", ml: "സ്ട്രീറ്റ് വ്യാപാരി" },
  "sidebar.switchRole": { en: "Switch Portal View", ml: "പോർട്ടൽ മാറ്റുക" },
  "sidebar.pendingAssignment": { en: "Pending Assignment", ml: "വിവരങ്ങൾ തിട്ടപ്പെടുത്തുന്നു" },

  // Statuses & Badges
  "status.valid": { en: "Permit Issued", ml: "പെർമിറ്റ് നൽകിയിട്ടുണ്ട്" },
  "status.approved": { en: "Approved", ml: "അംഗീകരിച്ചു" },
  "status.submitted": { en: "Submitted", ml: "സമർപ്പിച്ചു" },
  "status.underReview": { en: "Under Review", ml: "പരിശോധനയിൽ" },
  "status.inProgress": { en: "In Progress", ml: "പുരോഗമിക്കുന്നു" },
  "status.resolved": { en: "Resolved", ml: "പരിഹരിച്ചു" },
  "status.rejected": { en: "Rejected", ml: "നിരസിച്ചു" },
  "status.renewalDue": { en: "Renewal Required", ml: "പുതുക്കൽ ആവശ്യമാണ്" },
  "status.renewalRequested": { en: "Renewal Requested", ml: "പുതുക്കൽ അപേക്ഷിച്ചു" },
  "status.expired": { en: "Expired", ml: "കാലാവധി കഴിഞ്ഞു" },
  "status.notApplied": { en: "Not Applied", ml: "അപേക്ഷിച്ചിട്ടില്ല" },
  "status.allocated": { en: "Assigned", ml: "സ്ഥലം അനുവദിച്ചു" },
  "status.unallocated": { en: "Unallocated", ml: "സ്ഥലം അനുവദിച്ചിട്ടില്ല" },
  "status.pendingAssignment": { en: "Pending Assignment", ml: "വിവരങ്ങൾ തിട്ടപ്പെടുത്തുന്നു" },

  // Login & Sign-up Page Titles & Labels
  "login.title": {
    en: "Welcome to eVyapara",
    ml: "ഇവ്യാപാരയിലേക്ക് സ്വാഗതം",
  },
  "login.subtitle": {
    en: "Smart Vendor Management Platform for Thiruvananthapuram Municipal Corporation",
    ml: "തിരുവനന്തപുരം നഗരസഭ സ്മാർട്ട് വെണ്ടർ മാനേജ്‌മെന്റ് പ്ലാറ്റ്‌ഫോം",
  },
  "login.mainTitle": { en: "Vendor Portal & Municipal Governance", ml: "വ്യാപാരി പോർട്ടൽ & നഗരസഭ ഭരണനിർവ്വഹണം" },
  "login.mainSub": {
    en: "Register your vendor account, apply for vending space, or log in to manage municipal allocations.",
    ml: "വ്യാപാരി അക്കൗണ്ട് രജിസ്റ്റർ ചെയ്യുക, കച്ചവട സ്ഥലത്തിനായി അപേക്ഷിക്കുക, അല്ലെങ്കിൽ ലോഗിൻ ചെയ്യുക.",
  },
  "login.tabVendorLogin": { en: "Vendor Login", ml: "വ്യാപാരി ലോഗിൻ" },
  "login.tabVendorRegister": { en: "Vendor Registration", ml: "വ്യാപാരി രജിസ്ട്രേഷൻ" },
  "login.tabAdminLogin": { en: "Municipal Admin", ml: "മുൻസിപ്പൽ അഡ്മിൻ" },
  "login.emailLabel": { en: "Official Email Address", ml: "ഇമെയിൽ വിലാസം" },
  "login.vendorEmailLabel": { en: "Registered Email / Mobile", ml: "രജിസ്റ്റർ ചെയ്ത ഇമെയിൽ / മൊബൈൽ" },
  "login.passwordLabel": { en: "Account Password", ml: "പാസ്‌വേഡ്" },
  "login.fullNameLabel": { en: "Full Name (As per Aadhaar/ID)", ml: "പൂർണ്ണ നാമം (ആധാർ പ്രകാരം)" },
  "login.mobileLabel": { en: "Mobile Phone Number", ml: "മൊബൈൽ നമ്പർ" },
  "login.confirmPasswordLabel": { en: "Confirm Password", ml: "പാസ്‌വേഡ് സ്ഥിരീകരിക്കുക" },
  "login.signInBtn": { en: "Sign In to Vendor Portal", ml: "വ്യാപാരി പോർട്ടലിലേക്ക് പ്രവേശിക്കുക" },
  "login.registerBtn": { en: "Create Vendor Account", ml: "വ്യാപാരി അക്കൗണ്ട് സൃഷ്ടിക്കുക" },
  "login.adminSignInBtn": { en: "Sign In as Municipal Officer", ml: "ഓഫീസർ പ്രവേശനം" },
  "login.quickTestVendor": { en: "Quick Test: Log in as Vendor", ml: "വ്യാപാരി അക്കൗണ്ട് പരീക്ഷിക്കുക" },
  "login.quickTestAdmin": { en: "Quick Test: Log in as Admin", ml: "അഡ്മിൻ അക്കൗണ്ട് പരീക്ഷിക്കുക" },

  // OTP Verification Modal
  "otp.modalTitle": { en: "Two-Factor Verification (OTP)", ml: "ദ്വിഘടക സുരക്ഷാ പരിശോധന (OTP)" },
  "otp.codeLabel": { en: "Enter 6-Digit Verification Code", ml: "6-അക്ക വെരിഫിക്കേഷൻ കോഡ് നൽകുക" },
  "otp.expiresIn": { en: "Code expires in", ml: "കാലാവധി തീരാൻ" },
  "otp.verifyBtn": { en: "Verify OTP & Complete Login", ml: "പരിശോധിച്ച് പ്രവേശിക്കുക" },
  "otp.resendBtn": { en: "Resend OTP Code", ml: "പുതിയ ഒ.ടി.പി അയക്കുക" },
  "otp.attempts": { en: "Attempts", ml: "ശ്രമങ്ങൾ" },

  // Vendor Dashboard Main Page
  "vendor.welcomeHeader": { en: "Thiruvananthapuram Street Vendor Portal", ml: "തിരുവനന്തപുരം നഗരസഭ വ്യാപാരി പോർട്ടൽ" },
  "vendor.welcomeTitle": { en: "Welcome", ml: "സ്വാഗതം" },
  "vendor.tmcVendorId": { en: "TMC Vendor ID", ml: "വ്യാപാരി ഐ.ഡി" },
  "vendor.registeredContact": { en: "Registered Contact", ml: "ബന്ധപ്പെടാനുള്ള നമ്പർ" },
  "vendor.applyPermitBtn": { en: "Apply for Vendor Permit", ml: "പെർമിറ്റിനായി അപേക്ഷിക്കുക" },
  "vendor.digitalQrPassBtn": { en: "Digital QR Pass", ml: "ഡിജിറ്റൽ ക്യുആർ പാസ്" },
  "vendor.permitNoticeTitle": { en: "Street Vendor Permit Renewal Notice", ml: "പെർമിറ്റ് പുതുക്കൽ മുന്നറിയിപ്പ്" },
  "vendor.renewPermitNowBtn": { en: "Renew Permit Now", ml: "പെർമിറ്റ് ഇപ്പോൾ പുതുക്കുക" },
  "vendor.renewalUnderReview": { en: "Renewal Under Review by TMC", ml: "പുതുക്കൽ പരിശോധനയിലാണ്" },
  "vendor.reuploadDocTitle": { en: "Additional Documents Requested by Municipal Officer", ml: "കൂടുതൽ രേഖകൾ ആവശ്യപ്പെട്ടിട്ടുണ്ട്" },
  "vendor.reuploadDocBtn": { en: "Re-Upload Document Now", ml: "രേഖ വീണ്ടും അപ്‌ലോഡ് ചെയ്യുക" },
  "vendor.rejectedNoticeTitle": { en: "Application Rejected by Town Vending Committee", ml: "അപേക്ഷ നിരസിക്കപ്പെട്ടു" },
  "vendor.submitNewAppBtn": { en: "Submit New Permit Application", ml: "പുതിയ അപേക്ഷ സമർപ്പിക്കുക" },
  "vendor.permitStatusTitle": { en: "Permit Status", ml: "പെർമിറ്റ് സ്റ്റാറ്റസ്" },
  "vendor.officialPermitStatus": { en: "Official Permit Status", ml: "ഔദ്യോഗിക പെർമിറ്റ് വിവരം" },
  "vendor.allocatedSpotTitle": { en: "Allocated Spot Location", ml: "അനുവദിച്ച സ്ഥലം" },
  "vendor.noSpotAllocated": { en: "No Spot Allocated", ml: "സ്ഥലം അനുവദിച്ചിട്ടില്ല" },
  "vendor.activeAppsTitle": { en: "Active Applications", ml: "അപേക്ഷകൾ" },
  "vendor.annualFeeTitle": { en: "Annual Permit Fee", ml: "വാർഷിക ഫീസ്" },
  "vendor.mode": { en: "Vendor Mode", ml: "വ്യാപാരി മോഡ്" },
  "admin.mode": { en: "Municipal Admin", ml: "മുൻസിപ്പൽ അഡ്മിൻ" },

  // Common UI Actions & Search
  "action.logout": { en: "Logout", ml: "ലോഗ് ഔട്ട്" },
  "action.dashboard": { en: "Dashboard", ml: "ഡാഷ്ബോർഡ്" },
  "action.search": { en: "Search TMC wards, vendors, permits...", ml: "വാർഡുകൾ, വ്യാപാരികൾ, പെർമിറ്റുകൾ തിരയുക..." },
  "lang.label": { en: "Language", ml: "ഭാഷ" },
};

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key, fallback) => fallback || key,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const saved = localStorage.getItem("tmc_lang") as Language;
    if (saved === "en" || saved === "ml") {
      setLanguageState(saved);
      if (typeof document !== "undefined") {
        document.documentElement.lang = saved;
      }
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("tmc_lang", lang);
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  };

  const t = (key: string, fallback?: string): string => {
    if (translations[key] && translations[key][language]) {
      return translations[key][language];
    }
    // Fallback to English translation if key exists in English
    if (translations[key] && translations[key]["en"]) {
      return translations[key]["en"];
    }
    // Custom explicit fallback if passed
    if (fallback) return fallback;
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
