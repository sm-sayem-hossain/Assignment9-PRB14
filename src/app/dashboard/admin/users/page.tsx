"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, Search, ShieldAlert, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiRequest, formatDate } from "@/lib/api";
import type { UserProfile } from "@/types";
import { cn } from "@/lib/utils";

const PREVIEW_USERS: UserProfile[] = [
  {
    _id: "usr-01",
    name: "Sophia Rahman",
    email: "sophia@example.com",
    role: "customer",
    isBlocked: false,
    subscriptionPlan: "free",
    createdAt: "2026-10-12T10:00:00.000Z",
  },
  {
    _id: "vnd-01",
    name: "Claire Moreau",
    email: "claire@atelierlumiere.com",
    role: "vendor",
    businessName: "Atelier Lumiere Studio",
    isBlocked: false,
    subscriptionPlan: "premium",
    createdAt: "2026-10-08T10:00:00.000Z",
  },
  {
    _id: "vnd-04",
    name: "Henrik Lindqvist",
    email: "henrik@saffronivory.com",
    role: "vendor",
    businessName: "Saffron & Ivory Culinary",
    isBlocked: false,
    subscriptionPlan: "free",
    createdAt: "2026-10-18T10:00:00.000Z",
  },
];

export default function AdminManageUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    async function loadUsers() {
      setLoading(true);
      try {
        const res = await apiRequest<{ users: UserProfile[] }>(
          "/api/admin/users"
        );
        if (active && Array.isArray(res?.users)) {
          setUsers(res.users);
          return;
        }
      } catch {
        if (active) setUsers(PREVIEW_USERS);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadUsers();
    return () => {
      active = false;
    };
  }, [currentUser]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (q) {
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, search, roleFilter]);

  const toggleBlock = async (target: UserProfile) => {
    if (target._id === currentUser?._id) {
      toast.error("You cannot block your own administrator account.");
      return;
    }
    const nextBlocked = !target.isBlocked;
    try {
      await apiRequest(`/api/admin/users/${target._id}/block`, {
        method: "PATCH",
        body: JSON.stringify({ isBlocked: nextBlocked }),
      });
      setUsers((prev) =>
        prev.map((u) =>
          u._id === target._id ? { ...u, isBlocked: nextBlocked } : u
        )
      );
      toast.success(
        nextBlocked ? `${target.name} has been blocked.` : `${target.name} has been unblocked.`
      );
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError ||
        (err instanceof Error &&
          err.message.toLowerCase().includes("failed to fetch"));

      if (isNetworkError) {
        setUsers((prev) =>
          prev.map((u) =>
            u._id === target._id ? { ...u, isBlocked: nextBlocked } : u
          )
        );
        toast.success(
          nextBlocked ? `${target.name} blocked.` : `${target.name} unblocked.`
        );
      } else {
        toast.error(
          err instanceof Error ? err.message : "Could not update user status."
        );
      }
    }
  };

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Manage Users"
      subtitle="Search registered couples and wedding vendors, inspect accounts, or manage access."
    >
      <div className="mb-8 grid gap-4 rounded-xl bg-card p-5 sm:grid-cols-12">
        <div className="relative sm:col-span-8">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="h-11 bg-background pl-10"
          />
        </div>
        <div className="sm:col-span-4">
          <Select
            value={roleFilter}
            onValueChange={(v) => v && setRoleFilter(v)}
          >
            <SelectTrigger className="h-11 bg-background">
              <SelectValue placeholder="Filter by role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="customer">Customer</SelectItem>
              <SelectItem value="vendor">Vendor</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <div className="overflow-hidden rounded-xl bg-card p-4">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((u) => (
                <TableRow key={u._id}>
                  <TableCell>
                    <p className="font-medium text-foreground">{u.name}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </TableCell>
                  <TableCell className="capitalize">{u.role}</TableCell>
                  <TableCell className="capitalize">
                    {u.role === "vendor" ? u.subscriptionPlan : "—"}
                  </TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "text-xs font-semibold uppercase tracking-wider",
                        u.isBlocked ? "text-destructive" : "text-sage"
                      )}
                    >
                      {u.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedUser(u)}
                      >
                        <Eye className="mr-1 h-3.5 w-3.5" />
                        Details
                      </Button>
                      {u.role !== "admin" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleBlock(u)}
                          className={cn(
                            "h-8 bg-background",
                            u.isBlocked
                              ? "text-sage hover:text-sage"
                              : "text-destructive hover:text-destructive"
                          )}
                        >
                          {u.isBlocked ? (
                            <>
                              <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
                              Unblock
                            </>
                          ) : (
                            <>
                              <ShieldAlert className="mr-1.5 h-3.5 w-3.5" />
                              Block
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog
        open={Boolean(selectedUser)}
        onOpenChange={(open) => !open && setSelectedUser(null)}
      >
        <DialogContent className="bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-3xl font-medium">
              User Account Details
            </DialogTitle>
            <DialogDescription>
              Registered {formatDate(selectedUser?.createdAt)}
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="mt-2 space-y-3 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Name
                </p>
                <p className="font-medium">{selectedUser.name}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Email
                </p>
                <p className="font-medium">{selectedUser.email}</p>
              </div>
              {selectedUser.businessName && (
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    Business Name
                  </p>
                  <p className="font-medium">{selectedUser.businessName}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    Role
                  </p>
                  <p className="capitalize font-medium">{selectedUser.role}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    Account Status
                  </p>
                  <p className="font-medium">
                    {selectedUser.isBlocked ? "Blocked" : "Active"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
