"use client";

import React, { useState, useEffect } from "react";
import { Download, AlertCircle, Lock } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/context/AuthContext";
import { formatCurrency } from "@/lib/utils";

interface PaymentRecord {
  id: string;
  transactionId: string;
  vendorId: string;
  date: string;
  amountINR: number;
  status: string;
  paymentType: string;
  receiptNumber: string;
  paymentMethod: string;
}

export default function VendorPaymentsPage() {
  const { activeVendor } = useAuth();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [vendorData, setVendorData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadPaymentsAndVendor() {
      try {
        const targetId = activeVendor?.id || activeVendor?.vendorId;
        if (targetId) {
          const [pRes, vRes] = await Promise.all([
            fetch(`/api/payments?vendorId=${targetId}`),
            fetch(`/api/vendors/${targetId}`),
          ]);
          const pData = await pRes.json();
          const vData = await vRes.json();

          if (pData.success && pData.payments) setPayments(pData.payments);
          if (vData.success && vData.vendor) setVendorData(vData.vendor);
        }
      } catch (e) {
        console.error("Failed to load payments:", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadPaymentsAndVendor();
  }, [activeVendor]);

  const currentVendor = vendorData || activeVendor;
  const isApproved = currentVendor?.permitStatus === "valid";

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
          <span>Vendor Portal</span>
          <span>/</span>
          <span>Payments & Receipts</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display mt-0.5">
          Payments & License Fee Statements (INR ₹)
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Official digital receipts for annual permit fees and monthly slot allocation charges paid to TMC Treasury.
        </p>
      </div>

      {!isApproved ? (
        <Card variant="yellow" className="p-8 border-2 border-amber-300 text-center space-y-4 max-w-xl mx-auto my-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-extrabold text-slate-900 font-display">
              Payments Unlocked Upon Permit Approval
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              Fee payment processing becomes available only after your street vendor permit application has been reviewed and approved by the Thiruvananthapuram Town Vending Committee.
            </p>
          </div>
        </Card>
      ) : (
        <Card variant="default">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>
                TMC Payment History ({payments.length}) • Vendor ID:{" "}
                <span className="font-mono text-xs text-blue-700">
                  {currentVendor?.vendorId && currentVendor.vendorId !== "Pending Assignment"
                    ? currentVendor.vendorId
                    : "Pending Assignment"}
                </span>
              </CardTitle>
              <div className="flex items-center space-x-3">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={async () => {
                    const targetId = activeVendor?.id || activeVendor?.vendorId;
                    if (!targetId) return;
                    try {
                      const res = await fetch("/api/payments", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          vendorId: targetId,
                          amountINR: currentVendor?.annualFeeINR || 1800,
                          paymentType: "Annual Street Vending License Fee",
                          paymentMethod: "UPI / NetBanking",
                        }),
                      });
                      const data = await res.json();
                      if (data.success) {
                        alert(`Payment of ₹${data.payment.amountINR} processed successfully! Receipt #${data.payment.receiptNumber}`);
                        // Refresh payments
                        const pRes = await fetch(`/api/payments?vendorId=${targetId}`);
                        const pData = await pRes.json();
                        if (pData.success && pData.payments) setPayments(pData.payments);
                      } else {
                        alert(`Payment failed: ${data.error}`);
                      }
                    } catch (e: any) {
                      alert(`Payment error: ${e.message}`);
                    }
                  }}
                >
                  Pay Annual Fee ({formatCurrency(currentVendor?.annualFeeINR || 1800)})
                </Button>
                <Button variant="outline" size="sm" leftIcon={<Download className="w-4 h-4" />}>
                  Download Statement
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Payment Purpose</TableHead>
                  <TableHead>Receipt #</TableHead>
                  <TableHead>Date Paid</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Amount (₹)</TableHead>
                  <TableHead className="text-right">Receipt</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-6 text-xs text-slate-500">
                      No payment records found.
                    </TableCell>
                  </TableRow>
                ) : (
                  payments.map((txn) => (
                    <TableRow key={txn.transactionId}>
                      <TableCell>
                        <span className="font-bold text-blue-700">{txn.transactionId}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold text-slate-900">{txn.paymentType}</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs font-mono text-slate-600">{txn.receiptNumber}</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-slate-600">{txn.date}</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs font-bold text-slate-700">{txn.paymentMethod}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-black text-slate-900">{formatCurrency(txn.amountINR)}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => alert(`Downloading official TMC e-receipt ${txn.receiptNumber}...`)}>
                          Download
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
