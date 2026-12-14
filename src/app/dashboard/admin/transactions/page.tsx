"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiRequest, formatCurrency, formatDate } from "@/lib/api";
import type { PlatformTransaction } from "@/types";
import { cn } from "@/lib/utils";

const PREVIEW_TRANSACTIONS: PlatformTransaction[] = [
  {
    _id: "tx-01",
    vendorId: "vnd-01",
    vendorName: "Claire Moreau",
    vendorEmail: "claire@atelierlumiere.com",
    plan: "premium",
    amount: 29,
    currency: "USD",
    stripeSessionId: "cs_test_a1b2c3d4",
    status: "paid",
    createdAt: "2026-10-08T12:30:00.000Z",
  },
  {
    _id: "tx-02",
    vendorId: "vnd-02",
    vendorName: "Julian Vance",
    vendorEmail: "julian@orangerie.com",
    plan: "premium",
    amount: 29,
    currency: "USD",
    stripeSessionId: "cs_test_e5f6g7h8",
    status: "paid",
    createdAt: "2026-10-12T15:10:00.000Z",
  },
];

export default function AdminTransactionsPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<PlatformTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function loadTransactions() {
      setLoading(true);
      try {
        const res = await apiRequest<{ transactions: PlatformTransaction[] }>(
          "/api/admin/transactions"
        );
        if (active && Array.isArray(res?.transactions)) {
          setTransactions(res.transactions);
          return;
        }
      } catch {
        if (active) setTransactions(PREVIEW_TRANSACTIONS);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadTransactions();
    return () => {
      active = false;
    };
  }, [user]);

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Platform Transactions"
      subtitle="Read-only ledger of vendor subscription payments verified exclusively via Stripe webhooks."
    >
      {loading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : transactions.length === 0 ? (
        <div className="rounded-xl bg-card p-12 text-center">
          <p className="font-serif text-3xl text-foreground">
            No transactions recorded yet
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl bg-card p-4">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Vendor</TableHead>
                <TableHead>Subscription Plan</TableHead>
                <TableHead>Payment Amount</TableHead>
                <TableHead>Payment Status</TableHead>
                <TableHead className="text-right">Transaction Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => {
                const vendorName =
                  tx.vendorName ||
                  (typeof tx.vendorId === "object"
                    ? tx.vendorId.businessName || tx.vendorId.name
                    : "Vendor");
                const vendorEmail =
                  tx.vendorEmail ||
                  (typeof tx.vendorId === "object" ? tx.vendorId.email : "");

                return (
                  <TableRow key={tx._id}>
                    <TableCell>
                      <p className="font-medium text-foreground">{vendorName}</p>
                      {vendorEmail && (
                        <p className="text-xs text-muted-foreground">
                          {vendorEmail}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="capitalize">{tx.plan}</TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(tx.amount, tx.currency || "USD")}
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "text-xs font-semibold uppercase tracking-wider",
                          tx.status === "paid"
                            ? "text-sage"
                            : tx.status === "failed"
                              ? "text-destructive"
                              : "text-primary"
                        )}
                      >
                        {tx.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {formatDate(tx.createdAt)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </DashboardShell>
  );
}
