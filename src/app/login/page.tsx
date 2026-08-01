"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  UserCheck,
  MapPin,
  Lock,
  Mail,
  Phone,
  ArrowRight,
  CheckCircle2,
  UserPlus,
  AlertCircle,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { EVyaparaLogo } from "@/components/ui/EVyaparaLogo";
import { useAuth } from "@/lib/context/AuthContext";
import { useLanguage } from "@/lib/context/LanguageContext";

export default function LandingLoginPage() {
  const router = useRouter();
  const { loginAsMunicipal, loginAsVendor, setUserSession } = useAuth();
  const { t, language } = useLanguage();

  // Tab State: "vendor_login" | "vendor_register" | "admin_login"
  const [activeTab, setActiveTab] = useState<"vendor_login" | "vendor_register" | "admin_login">("vendor_login");

  // Admin form
  const [adminEmail, setAdminEmail] = useState("admin@tmc.gov.in");
  const [adminPassword, setAdminPassword] = useState("Admin123");

  // Vendor login form
  const [vendorEmail, setVendorEmail] = useState("suresh@tmc.kerala.gov.in");
  const [vendorPassword, setVendorPassword] = useState("vendor123");

  // Vendor registration form
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regMobile, setRegMobile] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");

  // OTP Modal & State
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpTarget, setOtpTarget] = useState("");
  const [otpType, setOtpType] = useState<"email" | "sms">("email");
  const [inputOtp, setInputOtp] = useState("");
  const [demoOtpMessage, setDemoOtpMessage] = useState("");
  const [otpTimer, setOtpTimer] = useState(300); // 5 minutes
  const [resendCooldown, setResendCooldown] = useState(0); // 30s resend cooldown
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [pendingUserData, setPendingUserData] = useState<any>(null);
  const [pendingRole, setPendingRole] = useState<"vendor" | "municipal">("vendor");

  // Feedback messages
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // OTP Countdown Timers
  useEffect(() => {
    let timerInterval: NodeJS.Timeout;
    if (showOtpModal && otpTimer > 0) {
      timerInterval = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timerInterval);
  }, [showOtpModal, otpTimer]);

  useEffect(() => {
    let cooldownInterval: NodeJS.Timeout;
    if (resendCooldown > 0) {
      cooldownInterval = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(cooldownInterval);
  }, [resendCooldown]);

  // Initiate OTP Login & Dispatch Verification
  const initiateOtpLogin = async (
    target: string,
    type: "email" | "sms",
    roleType: "vendor" | "municipal",
    userData?: any,
    customSuccessAlert?: string
  ) => {
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target, type }),
      });

      const data = await res.json();
      if (data.success) {
        setOtpTarget(target);
        setOtpType(type);
        setDemoOtpMessage(data.message);
        setPendingUserData(userData);
        setPendingRole(roleType);
        setOtpTimer(300);
        setResendCooldown(30);
        setOtpAttempts(0);
        setInputOtp("");
        setShowOtpModal(true);

        if (customSuccessAlert) {
          setSuccessMsg(customSuccessAlert);
        }
      } else {
        setErrorMsg(data.error || "Validation failed");
      }
    } catch {
      setErrorMsg("Network error verifying account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(adminEmail.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: adminEmail, password: adminPassword }),
      });
      const data = await res.json();
      if (data.success) {
        await initiateOtpLogin(adminEmail, "email", "municipal", data.user);
      } else {
        setErrorMsg(data.error || "No account found with the provided credentials.");
      }
    } catch {
      // Fallback demo admin
      await initiateOtpLogin(adminEmail, "email", "municipal", null);
    } finally {
      setLoading(false);
    }
  };

  const handleVendorLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const target = vendorEmail.trim();
    const isEmail = target.includes("@");

    if (isEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(target)) {
        setErrorMsg("Please enter a valid email address.");
        return;
      }
    } else {
      const digits = target.replace(/\D/g, "");
      if (digits.length !== 10 && !target.startsWith("+91")) {
        setErrorMsg("Please enter a valid 10-digit mobile number.");
        return;
      }
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: vendorEmail, password: vendorPassword }),
      });
      const data = await res.json();
      if (data.success) {
        await initiateOtpLogin(vendorEmail, isEmail ? "email" : "sms", "vendor", data.user);
      } else {
        setErrorMsg(data.error || "No account found with the provided credentials.");
      }
    } catch {
      // Fallback demo vendor
      await initiateOtpLogin(vendorEmail, isEmail ? "email" : "sms", "vendor", null);
    } finally {
      setLoading(false);
    }
  };

  const handleVendorRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!regName.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(regEmail.trim())) {
      setErrorMsg("Invalid email address.");
      return;
    }

    const digits = regMobile.replace(/\D/g, "");
    if (digits.length !== 10) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    if (regPassword.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName.trim(),
          email: regEmail.trim(),
          mobile: regMobile.trim(),
          password: regPassword,
          confirmPassword: regConfirmPassword,
        }),
      });
      const data = await res.json();

      if (data.success) {
        await initiateOtpLogin(
          regEmail.trim(),
          "email",
          "vendor",
          data.user,
          "✓ Registration Successful! An OTP has been sent to your email and mobile."
        );
      } else {
        setErrorMsg(data.error || "Registration failed. Please verify your details.");
      }
    } catch (e: any) {
      setErrorMsg(e.message || "Unable to complete registration. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!inputOtp.trim()) {
      setErrorMsg("Please enter the 6-digit OTP code.");
      return;
    }

    if (otpTimer <= 0) {
      setErrorMsg("OTP expired. Please request a new OTP.");
      return;
    }

    if (otpAttempts >= 5) {
      setErrorMsg("Too many attempts. Please request a new OTP.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target: otpTarget, otp: inputOtp }),
      });

      const data = await res.json();
      if (data.success) {
        setSuccessMsg("✓ OTP verified successfully! Loading your dashboard...");
        setTimeout(() => {
          if (pendingUserData) {
            setUserSession(pendingUserData);
          } else if (pendingRole === "municipal") {
            loginAsMunicipal();
          }

          const targetRole = pendingUserData?.role || (pendingRole === "municipal" ? "ADMIN" : "VENDOR");
          if (targetRole === "ADMIN") {
            router.push("/dashboard");
          } else {
            router.push("/vendor-dashboard");
          }
        }, 800);
      } else {
        setOtpAttempts((prev) => prev + 1);
        setErrorMsg(data.error || "OTP verification failed. Please check the code.");
      }
    } catch {
      setOtpAttempts((prev) => prev + 1);
      setErrorMsg("Invalid OTP. Please check the code and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    await initiateOtpLogin(otpTarget, otpType, pendingRole, pendingUserData);
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-4 sm:p-8">
      {/* Top Header / Branding */}
      <div className="max-w-5xl mx-auto w-full flex items-center justify-between py-3 border-b border-slate-200">
        <EVyaparaLogo size="md" subtitle={t("portal.title")} />

        <div className="flex items-center space-x-3">
          <div className="hidden sm:flex items-center space-x-2 text-xs font-extrabold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-200 shadow-2xs">
            <MapPin className="w-4 h-4 text-blue-600" />
            <span>{t("portal.tag")}</span>
          </div>

          {/* Top-Right Corner Language Selector */}
          <LanguageSelector variant="auto" />
        </div>
      </div>

      {/* Main Container - Centered Vertically */}
      <div className="max-w-xl mx-auto w-full my-auto py-6 space-y-5">
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight font-display">
            {t("login.title", "Welcome to eVyapara")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-semibold max-w-md mx-auto">
            {t("login.subtitle", "Smart Vendor Management Platform for Thiruvananthapuram Municipal Corporation")}
          </p>
          <div className="inline-flex items-center space-x-1.5 text-[11px] font-extrabold text-blue-700 bg-blue-100/70 px-3 py-1 rounded-full border border-blue-200">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>AI-Powered Smart Vendor Management Platform</span>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex p-1 bg-slate-200/90 rounded-2xl border border-slate-300 shadow-2xs">
          <button
            onClick={() => { setActiveTab("vendor_login"); setErrorMsg(""); setSuccessMsg(""); }}
            className={`flex-1 py-2.5 text-xs font-black rounded-xl transition-all ${
              activeTab === "vendor_login" ? "bg-white text-blue-700 shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t("login.tabVendorLogin")}
          </button>
          <button
            onClick={() => { setActiveTab("vendor_register"); setErrorMsg(""); setSuccessMsg(""); }}
            className={`flex-1 py-2.5 text-xs font-black rounded-xl transition-all ${
              activeTab === "vendor_register" ? "bg-white text-amber-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t("login.tabVendorRegister")}
          </button>
          <button
            onClick={() => { setActiveTab("admin_login"); setErrorMsg(""); setSuccessMsg(""); }}
            className={`flex-1 py-2.5 text-xs font-black rounded-xl transition-all ${
              activeTab === "admin_login" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t("login.tabAdminLogin")}
          </button>
        </div>

        {/* Feedback Messages */}
        {errorMsg && !showOtpModal && (
          <div className="p-3.5 bg-rose-100 text-rose-900 text-xs font-bold rounded-xl border border-rose-300 flex items-center gap-2 shadow-2xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-700" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && !showOtpModal && (
          <div className="p-3.5 bg-emerald-100 text-emerald-900 text-xs font-bold rounded-xl border border-emerald-300 flex items-center gap-2 shadow-2xs">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* TAB 1: VENDOR LOGIN */}
        {activeTab === "vendor_login" && (
          <Card variant="yellow" className="p-6 border-2 border-amber-300 space-y-4 shadow-xs">
            <div className="flex items-center space-x-3 pb-3 border-b border-amber-200">
              <div className="p-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">{t("login.tabVendorLogin")}</h3>
                <p className="text-xs text-slate-600 font-medium">{t("login.mainSub")}</p>
              </div>
            </div>

            <form onSubmit={handleVendorLoginSubmit} className="space-y-3">
              <Input
                label={t("login.vendorEmailLabel")}
                required
                value={vendorEmail}
                onChange={(e) => setVendorEmail(e.target.value)}
                leftIcon={<Mail className="w-4 h-4" />}
              />
              <Input
                label={t("login.passwordLabel")}
                type="password"
                required
                value={vendorPassword}
                onChange={(e) => setVendorPassword(e.target.value)}
                leftIcon={<Lock className="w-4 h-4" />}
              />

              <div className="text-[11px] font-mono text-slate-700 bg-amber-100/60 p-2.5 rounded-xl border border-amber-300">
                Demo Vendor: <strong>suresh@tmc.kerala.gov.in</strong> / <strong>vendor123</strong>
              </div>

              <div className="space-y-1.5 pt-1">
                <Button
                  variant="primary"
                  type="submit"
                  className="w-full bg-slate-950 hover:bg-slate-800 text-white rounded-xl py-2.5 font-extrabold"
                  disabled={loading}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  {loading ? "Submitting..." : "Continue to OTP Verification"}
                </Button>
                <p className="text-[11px] text-slate-500 text-center font-medium">
                  An OTP will be sent to your registered mobile number or email.
                </p>
              </div>
            </form>
          </Card>
        )}

        {/* TAB 2: VENDOR SIGN UP */}
        {activeTab === "vendor_register" && (
          <Card variant="default" className="p-6 border-2 border-slate-300 space-y-4 shadow-xs">
            <div className="flex items-center space-x-3 pb-3 border-b border-slate-200">
              <div className="p-2.5 rounded-xl bg-blue-600 text-white font-bold">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">{t("login.tabVendorRegister")}</h3>
                <p className="text-xs text-slate-500 font-medium">Create vendor account to apply for TMC vending spots.</p>
              </div>
            </div>

            <form onSubmit={handleVendorRegisterSubmit} className="space-y-3">
              <Input
                label={t("login.fullNameLabel")}
                placeholder="e.g. Ramesh V. Nair"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label={t("login.emailLabel")}
                  type="email"
                  placeholder="ramesh@gmail.com"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  leftIcon={<Mail className="w-4 h-4" />}
                />
                <Input
                  label={t("login.mobileLabel")}
                  placeholder="9847000000"
                  required
                  value={regMobile}
                  onChange={(e) => setRegMobile(e.target.value)}
                  leftIcon={<Phone className="w-4 h-4" />}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label={t("login.passwordLabel")}
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  leftIcon={<Lock className="w-4 h-4" />}
                />
                <Input
                  label={t("login.confirmPasswordLabel")}
                  type="password"
                  required
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  leftIcon={<Lock className="w-4 h-4" />}
                />
              </div>

              <div className="space-y-1.5 pt-1">
                <Button
                  variant="primary"
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-2.5 font-extrabold"
                  disabled={loading}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  {loading ? "Submitting..." : "Create Account & Send OTP"}
                </Button>
                <p className="text-[11px] text-slate-500 text-center font-medium">
                  An OTP will be sent to your registered mobile number or email.
                </p>
              </div>
            </form>
          </Card>
        )}

        {/* TAB 3: ADMIN LOGIN */}
        {activeTab === "admin_login" && (
          <Card variant="blue" className="p-6 border-2 border-blue-300 space-y-4 shadow-xs">
            <div className="flex items-center space-x-3 pb-3 border-b border-blue-200">
              <div className="p-2.5 rounded-xl bg-blue-600 text-white font-bold">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">{t("login.tabAdminLogin")}</h3>
                <p className="text-xs text-slate-600 font-medium">Thiruvananthapuram Municipal Authority Access</p>
              </div>
            </div>

            <form onSubmit={handleAdminSubmit} className="space-y-3">
              <Input
                label={t("login.emailLabel")}
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                leftIcon={<Mail className="w-4 h-4" />}
              />
              <Input
                label={t("login.passwordLabel")}
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                leftIcon={<Lock className="w-4 h-4" />}
              />

              <div className="text-[11px] font-mono text-slate-700 bg-blue-50 p-2.5 rounded-xl border border-blue-200">
                Demo Admin: <strong>admin@tmc.gov.in</strong> / <strong>Admin123</strong>
              </div>

              <div className="space-y-1.5 pt-1">
                <Button
                  variant="primary"
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-2.5 font-extrabold"
                  disabled={loading}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  {loading ? "Submitting..." : "Continue to OTP Verification"}
                </Button>
                <p className="text-[11px] text-slate-500 text-center font-medium">
                  An OTP will be sent to your registered mobile number or email.
                </p>
              </div>
            </form>
          </Card>
        )}
      </div>

      {/* STEP 2: OTP VERIFICATION MODAL */}
      {showOtpModal && (
        <Modal
          isOpen={showOtpModal}
          onClose={() => setShowOtpModal(false)}
          title="Two-Factor OTP Verification"
        >
          <form onSubmit={handleVerifyOtp} className="space-y-4 pt-1">
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-1">
              <div className="flex items-center gap-2 text-xs font-extrabold text-blue-900">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span>Security Verification Required</span>
              </div>
              <p className="text-xs text-blue-800">
                Enter the 6-digit OTP code sent to <strong>{otpTarget}</strong>.
              </p>
            </div>

            {demoOtpMessage && (
              <div className="p-3 bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p>{demoOtpMessage}</p>
                  <p className="text-[10px] text-emerald-700 font-normal mt-0.5">Demo mode enabled for hackathon evaluation.</p>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 bg-rose-100 text-rose-900 text-xs font-bold rounded-xl border border-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-100 text-emerald-900 text-xs font-bold rounded-xl border border-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">
                {t("otp.codeLabel")} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  maxLength={6}
                  placeholder="e.g. 482910"
                  className="civic-input pl-10 pr-4 py-2.5 rounded-xl text-base font-mono font-black tracking-widest text-center w-full focus:outline-none border border-slate-300"
                  value={inputOtp}
                  onChange={(e) => setInputOtp(e.target.value.replace(/\D/g, ""))}
                  autoFocus
                  required
                />
              </div>
            </div>

            {/* OTP Meta Info & Resend */}
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <div>
                <span>{t("otp.expiresIn")}: </span>
                <span className={`font-mono font-bold ${otpTimer < 60 ? "text-rose-600" : "text-slate-900"}`}>
                  {formatTimer(otpTimer)}
                </span>
              </div>
              <div>
                <span>{t("otp.attempts")}: </span>
                <span className="font-bold text-slate-900">{otpAttempts}/5</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendCooldown > 0}
                className={`text-xs font-bold flex items-center gap-1 ${
                  resendCooldown > 0 ? "text-slate-400 cursor-not-allowed" : "text-blue-700 hover:text-blue-900"
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{resendCooldown > 0 ? `${t("otp.resendBtn")} (${resendCooldown}s)` : t("otp.resendBtn")}</span>
              </button>

              <div className="flex items-center space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowOtpModal(false)}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  className="bg-blue-700 hover:bg-blue-800 text-white font-extrabold"
                  disabled={loading}
                >
                  {loading ? "Verifying..." : t("otp.verifyBtn")}
                </Button>
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* Footer */}
      <div className="max-w-5xl mx-auto w-full py-2 border-t border-slate-200 text-center text-xs text-slate-500 font-medium">
        © 2026 eVyapara — {t("portal.title")}. All rights reserved.
      </div>
    </div>
  );
}
