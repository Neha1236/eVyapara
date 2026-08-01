"use client";

import React, { useState, useEffect } from "react";
import { Bell, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/lib/context/AuthContext";

interface DBNotification {
  id: string;
  title: string;
  content: string;
  severity: string;
  createdAt: string;
}

export default function VendorNotificationsPage() {
  const { activeVendor } = useAuth();
  const [notifications, setNotifications] = useState<DBNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadNotifications() {
      try {
        const targetId = activeVendor?.id || activeVendor?.vendorId;
        if (targetId) {
          const res = await fetch(`/api/notifications?vendorId=${targetId}`);
          const data = await res.json();
          if (data.success && data.notifications) {
            setNotifications(data.notifications);
          }
        }
      } catch (e) {
        console.error("Failed to load notifications:", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadNotifications();

    const interval = setInterval(() => {
      loadNotifications();
    }, 3000);

    return () => clearInterval(interval);
  }, [activeVendor]);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
          <span>Vendor Portal</span>
          <span>/</span>
          <span>Notifications</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display mt-0.5">
          TMC Announcements & Official Bulletins
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Stay updated on municipal advisories, market maintenance schedules, and permit renewal deadlines.
        </p>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <Card variant="default" className="p-6 text-center text-xs text-slate-500">
            Loading notifications from database...
          </Card>
        ) : notifications.length === 0 ? (
          <Card variant="default" className="p-6 text-center text-xs text-slate-500">
            No notifications found.
          </Card>
        ) : (
          notifications.map((n) => (
            <Card key={n.id} variant="default" className="p-5">
              <div className="flex items-start space-x-4">
                <div
                  className={`p-3 rounded-2xl shrink-0 ${
                    n.severity === "danger" || n.severity === "warning"
                      ? "bg-amber-100 text-amber-900 border border-amber-300"
                      : n.severity === "success"
                      ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                      : "bg-blue-100 text-blue-900 border border-blue-300"
                  }`}
                >
                  {n.severity === "danger" || n.severity === "warning" ? (
                    <AlertTriangle className="w-5 h-5" />
                  ) : n.severity === "success" ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Info className="w-5 h-5" />
                  )}
                </div>

                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900 font-display">{n.title}</h3>
                    <span className="text-xs text-slate-500">
                      {new Date(n.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{n.content}</p>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
