import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";
import { AuthProvider } from "@/lib/context/AuthContext";
import { LanguageProvider } from "@/lib/context/LanguageContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "eVyapara — Thiruvananthapuram Municipal Corporation Smart Vendor Management Platform",
  description:
    "eVyapara - Smart Municipal Vendor Allocation & Management Platform for Thiruvananthapuram Municipal Corporation (TMC), Kerala.",
  keywords: [
    "eVyapara",
    "Thiruvananthapuram Municipal Corporation",
    "TMC Vendor Allocation",
    "Kerala Smart City",
    "Street Vendor Registration",
    "Municipal Vendor Zone",
    "Town Vending Committee",
  ],
  authors: [{ name: "TMC eVyapara Team" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="bg-slate-50 text-slate-900 antialiased min-h-screen selection:bg-blue-100 selection:text-blue-900 font-sans">
        <LanguageProvider>
          <AuthProvider>
            <AppShell>{children}</AppShell>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
