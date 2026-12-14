"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Edit3, Loader2, PlusCircle, Power, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest, formatCurrency } from "@/lib/api";
import {
  WEDDING_CATEGORIES,
  type WeddingCategory,
  type WeddingService,
} from "@/types";
import { cn } from "@/lib/utils";

export default function VendorMyServicesPage() {
  const { user } = useAuth();
  const [services, setServices] = useState<WeddingService[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<WeddingService | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState<WeddingCategory>(
    WEDDING_CATEGORIES[0]
  );
  const [editPrice, setEditPrice] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editDescription, setEditDescription] = useState("");

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function loadServices() {
      setLoading(true);
      try {
        const res = await apiRequest<{ services: WeddingService[] }>(
          "/api/services/vendor"
        );
        if (active) setServices(res?.services || []);
      } catch {
        if (active) {
          const raw = localStorage.getItem("wedplan_preview_vendor_services");
          setServices(raw ? JSON.parse(raw) : []);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadServices();
    return () => {
      active = false;
    };
  }, [user]);

  const openEditDialog = (srv: WeddingService) => {
    setEditing(srv);
    setEditName(srv.serviceName);
    setEditCategory(srv.category);
    setEditPrice(String(srv.price));
    setEditLocation(srv.location);
    setEditDescription(srv.description);
  };

  const handleUpdateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);

    const patch = {
      serviceName: editName.trim(),
      category: editCategory,
      price: Number(editPrice),
      location: editLocation.trim(),
      description: editDescription.trim(),
    };

    try {
      const res = await apiRequest<{ service: WeddingService }>(
        `/api/services/${editing._id}`,
        {
          method: "PATCH",
          body: JSON.stringify(patch),
        }
      );
      setServices((prev) =>
        prev.map((s) => (s._id === editing._id ? res.service || { ...s, ...patch } : s))
      );
      toast.success("Service updated.");
      setEditing(null);
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError ||
        (err instanceof Error &&
          err.message.toLowerCase().includes("failed to fetch"));

      if (isNetworkError) {
        const updated = services.map((s) =>
          s._id === editing._id ? { ...s, ...patch } : s
        );
        setServices(updated);
        localStorage.setItem(
          "wedplan_preview_vendor_services",
          JSON.stringify(updated)
        );
        toast.success("Service updated.");
        setEditing(null);
      } else {
        toast.error(
          err instanceof Error ? err.message : "Could not update service."
        );
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleAvailability = async (srv: WeddingService) => {
    const nextActive = !srv.isActive;
    try {
      await apiRequest(`/api/services/${srv._id}/availability`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextActive }),
      });
      setServices((prev) =>
        prev.map((s) => (s._id === srv._id ? { ...s, isActive: nextActive } : s))
      );
      toast.success(
        nextActive
          ? "Service marked as active."
          : "Service paused from public listings."
      );
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError ||
        (err instanceof Error &&
          err.message.toLowerCase().includes("failed to fetch"));

      if (isNetworkError) {
        const updated = services.map((s) =>
          s._id === srv._id ? { ...s, isActive: nextActive } : s
        );
        setServices(updated);
        localStorage.setItem(
          "wedplan_preview_vendor_services",
          JSON.stringify(updated)
        );
        toast.success("Availability updated.");
      } else {
        toast.error(
          err instanceof Error ? err.message : "Could not toggle availability."
        );
      }
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    try {
      await apiRequest(`/api/services/${serviceId}`, {
        method: "DELETE",
      });
      setServices((prev) => prev.filter((s) => s._id !== serviceId));
      toast.success("Service deleted.");
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError ||
        (err instanceof Error &&
          err.message.toLowerCase().includes("failed to fetch"));

      if (isNetworkError) {
        const remaining = services.filter((s) => s._id !== serviceId);
        setServices(remaining);
        localStorage.setItem(
          "wedplan_preview_vendor_services",
          JSON.stringify(remaining)
        );
        toast.success("Service deleted.");
      } else {
        toast.error(
          err instanceof Error ? err.message : "Could not delete service."
        );
      }
    }
  };

  return (
    <DashboardShell
      allowedRoles={["vendor"]}
      title="My Services"
      subtitle="Manage your wedding packages, monitor admin approval status, and control listing availability."
    >
      <div className="mb-8 flex justify-end">
        <Link
          href="/dashboard/vendor/add-service"
          className={cn(
            buttonVariants({ variant: "default" }),
            "h-10 bg-primary text-primary-foreground hover:bg-primary/90"
          )}
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Add New Service
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-xl bg-card p-12 text-center">
          <h2 className="font-serif text-3xl text-foreground">
            No services published yet
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Create your first wedding service listing to appear in the WedPlan
            directory after approval.
          </p>
          <Link
            href="/dashboard/vendor/add-service"
            className={cn(
              buttonVariants({ variant: "default" }),
              "mt-6 bg-primary text-primary-foreground hover:bg-primary/90"
            )}
          >
            Add Service
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {services.map((srv) => (
            <div
              key={srv._id}
              className="flex flex-col gap-6 rounded-xl bg-card p-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-5">
                <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <Image
                    src={srv.images?.[0] || "/images/cat-photography.jpg"}
                    alt={srv.serviceName}
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em]">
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
                      {srv.isActive !== false ? "Active" : "Paused"}
                    </span>
                  </div>
                  <h3 className="mt-1 font-serif text-2xl font-medium text-foreground">
                    {srv.serviceName}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {srv.category} &middot; {srv.location} &middot;{" "}
                    <span className="font-medium text-foreground">
                      {formatCurrency(srv.price)}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {srv.status === "approved" && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleAvailability(srv)}
                    className="h-9 bg-background"
                  >
                    <Power className="mr-1.5 h-3.5 w-3.5" />
                    {srv.isActive !== false ? "Pause" : "Activate"}
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEditDialog(srv)}
                  className="h-9 bg-background"
                >
                  <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteService(srv._id)}
                  className="h-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        <DialogContent className="bg-card sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif text-3xl font-medium">
              Update Service
            </DialogTitle>
            <DialogDescription>
              Edit your service details below.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateService} className="mt-2 space-y-4">
            <div className="space-y-1.5">
              <Label>Service Name</Label>
              <Input
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-10 bg-background"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={editCategory}
                  onValueChange={(v) => setEditCategory(v as WeddingCategory)}
                >
                  <SelectTrigger className="h-10 bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {WEDDING_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Price (USD)</Label>
                <Input
                  type="number"
                  min={1}
                  required
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="h-10 bg-background"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Location</Label>
              <Input
                required
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                className="h-10 bg-background"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                rows={4}
                required
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="bg-background"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={savingEdit}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {savingEdit ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
