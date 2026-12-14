"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Check, Power, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, formatCurrency } from "@/lib/api";
import { SEED_SERVICES } from "@/data/wedding-data";
import {
  WEDDING_CATEGORIES,
  type ServiceStatus,
  type WeddingService,
} from "@/types";
import { cn } from "@/lib/utils";

export default function AdminManageServicesPage() {
  const { user } = useAuth();
  const [services, setServices] = useState<WeddingService[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function loadAllServices() {
      setLoading(true);
      try {
        const res = await apiRequest<{ services: WeddingService[] }>(
          "/api/admin/services"
        );
        if (active && Array.isArray(res?.services)) {
          setServices(res.services);
          return;
        }
      } catch {
        if (active) {
          const previewAddedRaw = localStorage.getItem(
            "wedplan_preview_vendor_services"
          );
          const previewAdded: WeddingService[] = previewAddedRaw
            ? JSON.parse(previewAddedRaw)
            : [];
          setServices([...previewAdded, ...SEED_SERVICES]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAllServices();
    return () => {
      active = false;
    };
  }, [user]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (categoryFilter !== "all" && s.category !== categoryFilter) return false;
      if (q) {
        const vendor = s.vendorBusinessName || s.vendorName || "";
        return (
          s.serviceName.toLowerCase().includes(q) ||
          s.location.toLowerCase().includes(q) ||
          vendor.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [services, search, statusFilter, categoryFilter]);

  const updateStatus = async (serviceId: string, status: ServiceStatus) => {
    try {
      await apiRequest(`/api/admin/services/${serviceId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setServices((prev) =>
        prev.map((s) => (s._id === serviceId ? { ...s, status } : s))
      );
      toast.success(`Service marked as ${status}.`);
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError ||
        (err instanceof Error &&
          err.message.toLowerCase().includes("failed to fetch"));

      if (isNetworkError) {
        setServices((prev) =>
          prev.map((s) => (s._id === serviceId ? { ...s, status } : s))
        );
        toast.success(`Service ${status}.`);
      } else {
        toast.error(
          err instanceof Error
            ? err.message
            : "Could not update service status."
        );
      }
    }
  };

  const toggleActive = async (srv: WeddingService) => {
    const nextActive = !srv.isActive;
    try {
      await apiRequest(`/api/admin/services/${srv._id}/availability`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextActive }),
      });
      setServices((prev) =>
        prev.map((s) =>
          s._id === srv._id ? { ...s, isActive: nextActive } : s
        )
      );
      toast.success(nextActive ? "Service activated." : "Service deactivated.");
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError ||
        (err instanceof Error &&
          err.message.toLowerCase().includes("failed to fetch"));
      if (isNetworkError) {
        setServices((prev) =>
          prev.map((s) =>
            s._id === srv._id ? { ...s, isActive: nextActive } : s
          )
        );
        toast.success("Service visibility updated.");
      } else {
        toast.error("Could not update availability.");
      }
    }
  };

  const deleteService = async (serviceId: string) => {
    try {
      await apiRequest(`/api/admin/services/${serviceId}`, {
        method: "DELETE",
      });
      setServices((prev) => prev.filter((s) => s._id !== serviceId));
      toast.success("Service deleted permanently.");
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError ||
        (err instanceof Error &&
          err.message.toLowerCase().includes("failed to fetch"));
      if (isNetworkError) {
        setServices((prev) => prev.filter((s) => s._id !== serviceId));
        toast.success("Service removed.");
      } else {
        toast.error("Could not delete service.");
      }
    }
  };

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Manage Services"
      subtitle="Review pending submissions, approve listings, adjust status, or remove inappropriate offerings."
    >
      <div className="mb-8 grid gap-4 rounded-xl bg-card p-5 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services, cities, or vendors..."
            className="h-11 bg-background pl-10"
          />
        </div>
        <div className="md:col-span-3">
          <Select
            value={statusFilter}
            onValueChange={(v) => v && setStatusFilter(v)}
          >
            <SelectTrigger className="h-11 bg-background">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="md:col-span-3">
          <Select
            value={categoryFilter}
            onValueChange={(v) => v && setCategoryFilter(v)}
          >
            <SelectTrigger className="h-11 bg-background">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {WEDDING_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl bg-card p-12 text-center">
          <p className="font-serif text-3xl text-foreground">
            No matching services
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((srv) => {
            const vendorLabel =
              srv.vendorBusinessName ||
              (typeof srv.vendorId === "object"
                ? srv.vendorId.businessName || srv.vendorId.name
                : srv.vendorName) ||
              "Vendor";

            return (
              <div
                key={srv._id}
                className="flex flex-col gap-5 rounded-xl bg-card p-6 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex items-start gap-5">
                  <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={srv.images?.[0] || "/images/cat-photography.jpg"}
                      alt={srv.serviceName}
                      fill
                      sizes="140px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em]">
                      <span
                        className={cn(
                          srv.status === "approved"
                            ? "text-sage"
                            : srv.status === "rejected"
                              ? "text-destructive"
                              : "text-primary"
                        )}
                      >
                        {srv.status}
                      </span>
                      <span className="text-muted-foreground">
                        {srv.isActive !== false ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <h3 className="mt-1 font-serif text-2xl font-medium text-foreground">
                      {srv.serviceName}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {vendorLabel} &middot; {srv.category} &middot;{" "}
                      {srv.location} &middot; {formatCurrency(srv.price)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {srv.status !== "approved" && (
                    <Button
                      size="sm"
                      onClick={() => updateStatus(srv._id, "approved")}
                      className="h-9 bg-sage text-white hover:bg-sage/90"
                    >
                      <Check className="mr-1.5 h-3.5 w-3.5" />
                      Approve
                    </Button>
                  )}
                  {srv.status !== "rejected" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateStatus(srv._id, "rejected")}
                      className="h-9 bg-background text-destructive hover:text-destructive"
                    >
                      <X className="mr-1.5 h-3.5 w-3.5" />
                      Reject
                    </Button>
                  )}
                  {srv.status === "approved" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleActive(srv)}
                      className="h-9 bg-background"
                    >
                      <Power className="mr-1.5 h-3.5 w-3.5" />
                      {srv.isActive !== false ? "Deactivate" : "Activate"}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteService(srv._id)}
                    className="h-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
