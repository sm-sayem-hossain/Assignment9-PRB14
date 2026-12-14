"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/api";
import { uploadImageToImgBB } from "@/lib/imgbb";
import {
  WEDDING_CATEGORIES,
  type WeddingCategory,
  type WeddingService,
} from "@/types";

export default function VendorAddServicePage() {
  const router = useRouter();
  const { user } = useAuth();

  const [serviceName, setServiceName] = useState("");
  const [category, setCategory] = useState<WeddingCategory | "">("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [existingCount, setExistingCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    async function checkLimit() {
      try {
        const res = await apiRequest<{ services: WeddingService[] }>(
          "/api/services/vendor"
        );
        const activeCount = (res?.services || []).filter(
          (s) => s.status !== "rejected" && s.isActive !== false
        ).length;
        setExistingCount(activeCount);
      } catch {
        const raw = localStorage.getItem("wedplan_preview_vendor_services");
        const list = raw ? (JSON.parse(raw) as WeddingService[]) : [];
        setExistingCount(
          list.filter((s) => s.status !== "rejected" && s.isActive !== false)
            .length
        );
      }
    }
    checkLimit();
  }, [user]);

  const isFreePlanLimitReached =
    user?.subscriptionPlan !== "premium" && existingCount >= 3;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, 4)) {
        const url = await uploadImageToImgBB(file);
        uploaded.push(url);
      }
      setImages((prev) => [...prev, ...uploaded]);
      toast.success("Service photo uploaded.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (isFreePlanLimitReached) {
      toast.error(
        "Free plan allows up to 3 active services. Upgrade to Premium to add more."
      );
      return;
    }

    if (
      !serviceName.trim() ||
      !category ||
      !description.trim() ||
      !price ||
      !location.trim()
    ) {
      toast.error("Please complete all required service fields.");
      return;
    }

    if (Number(price) <= 0) {
      toast.error("Price must be greater than zero.");
      return;
    }

    if (images.length === 0) {
      toast.error("Please upload at least one service image.");
      return;
    }

    setSubmitting(true);
    const payload = {
      serviceName: serviceName.trim(),
      category,
      description: description.trim(),
      price: Number(price),
      location: location.trim(),
      images,
    };

    try {
      await apiRequest("/api/services", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      toast.success(
        "Service submitted! It is pending admin approval before going live."
      );
      router.push("/dashboard/vendor/services");
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError ||
        (err instanceof Error &&
          err.message.toLowerCase().includes("failed to fetch"));

      if (isNetworkError) {
        const raw = localStorage.getItem("wedplan_preview_vendor_services");
        const list = raw ? JSON.parse(raw) : [];
        list.unshift({
          _id: `srv-${Date.now()}`,
          vendorId: user._id,
          vendorName: user.name,
          vendorBusinessName: user.businessName,
          vendorPlan: user.subscriptionPlan,
          ...payload,
          status: "pending",
          isActive: true,
          createdAt: new Date().toISOString(),
        });
        localStorage.setItem(
          "wedplan_preview_vendor_services",
          JSON.stringify(list)
        );
        toast.success("Service submitted for admin review.");
        router.push("/dashboard/vendor/services");
      } else {
        toast.error(
          err instanceof Error ? err.message : "Could not add service."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell
      allowedRoles={["vendor"]}
      title="Add New Service"
      subtitle="Submit a new wedding offering. Newly created services start as Pending until reviewed by an admin."
    >
      {isFreePlanLimitReached && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-primary/10 p-6">
          <div>
            <h2 className="font-serif text-2xl font-medium text-foreground">
              Free Plan Limit Reached
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              You currently have {existingCount} services on the Free plan.
              Upgrade to Premium to publish unlimited wedding services.
            </p>
          </div>
          <Link
            href="/dashboard/vendor/subscription"
            className={cn(
              buttonVariants({ variant: "default" }),
              "bg-primary text-primary-foreground hover:bg-primary/90"
            )}
          >
            Upgrade to Premium
          </Link>
        </div>
      )}

      <div className="max-w-3xl rounded-xl bg-card p-5 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="srv-name">Service Name</Label>
              <Input
                id="srv-name"
                required
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                placeholder="e.g., Full-Day Editorial Film Coverage"
                className="h-11 bg-background"
              />
            </div>

            <div className="space-y-2">
              <Label>Service Category</Label>
              <Select
                value={category}
                onValueChange={(val) => setCategory(val as WeddingCategory)}
              >
                <SelectTrigger className="!h-11 w-full bg-background">
                  <SelectValue placeholder="Choose category" />
                </SelectTrigger>
                <SelectContent>
                  {WEDDING_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="srv-price">Starting Price (USD)</Label>
              <Input
                id="srv-price"
                type="number"
                min={1}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="2500"
                className="h-11 bg-background"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="srv-location">Location / City</Label>
              <Input
                id="srv-location"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Dhaka"
                className="h-11 bg-background"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="srv-desc">Description</Label>
            <Textarea
              id="srv-desc"
              rows={5}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what couples receive, deliverables, timelines, and your aesthetic approach..."
              className="bg-background"
            />
          </div>

          <div className="space-y-3">
            <Label>Service Images (Hosted via ImgBB)</Label>
            <div>
              <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-background px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
                {uploadingImage ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                ) : (
                  <Upload className="h-4 w-4 text-primary" />
                )}
                <span>
                  {uploadingImage
                    ? "Uploading images..."
                    : "Upload Service Images"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={uploadingImage}
                />
              </label>
            </div>

            {images.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-muted"
                  >
                    <Image
                      src={url}
                      alt={`Service upload ${idx + 1}`}
                      fill
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label="Remove image"
                      className="absolute right-2 top-2 rounded-md bg-background/90 p-1.5 text-destructive opacity-90 transition-opacity hover:opacity-100 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button
            type="submit"
            disabled={submitting || uploadingImage || isFreePlanLimitReached}
            className="h-12 bg-primary px-8 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting Service...
              </>
            ) : (
              "Publish for Approval"
            )}
          </Button>
        </form>
      </div>
    </DashboardShell>
  );
}
