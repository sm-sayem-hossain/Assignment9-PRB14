"use client";

import { useEffect, useState } from "react";
import { Mail } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, formatDate } from "@/lib/api";

interface Subscriber {
  _id: string;
  email: string;
  createdAt?: string;
}

export default function AdminSubscribersPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await apiRequest<{ subscribers: Subscriber[] }>(
          "/api/admin/subscribers"
        );
        if (active) setSubscribers(res.subscribers || []);
      } catch {
        if (active) setSubscribers([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Newsletter Subscribers"
      subtitle="Couples and visitors subscribed to seasonal WedPlan updates."
    >
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Mail className="h-4 w-4 text-primary" />
          <span>
            {loading
              ? "Loading subscribers..."
              : `${subscribers.length} total subscriber${subscribers.length === 1 ? "" : "s"}`}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : subscribers.length === 0 ? (
        <div className="rounded-2xl bg-card py-12 text-center">
          <p className="font-serif text-2xl text-foreground">
            No subscribers yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Emails submitted from the footer form will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border/70 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                <tr>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Subscribed Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {subscribers.map((sub) => (
                  <tr key={sub._id} className="hover:bg-muted/30">
                    <td className="px-6 py-4 font-medium text-foreground">
                      {sub.email}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {sub.createdAt ? formatDate(sub.createdAt) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
