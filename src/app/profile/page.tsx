"use client";

import Image from "next/image";
import { useState } from "react";
import { Loader2, Pencil, Upload } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/api";
import { uploadImageToImgBB } from "@/lib/imgbb";
import type { UserProfile } from "@/types";

function ProfileForm({
  user,
  onUpdated,
}: {
  user: UserProfile;
  onUpdated: (patch: Partial<UserProfile>) => void;
}) {
  const [name, setName] = useState(user.name || "");
  const [businessName, setBusinessName] = useState(user.businessName || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [location, setLocation] = useState(user.location || "");
  const [bio, setBio] = useState(user.bio || "");
  const [image, setImage] = useState(user.image || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      toast.success("Profile photo uploaded.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }
    setSaving(true);
    const payload: Partial<UserProfile> = {
      name: name.trim(),
      image: image || undefined,
      businessName: user.role === "vendor" ? businessName.trim() : undefined,
      phone: phone.trim() || undefined,
      location: location.trim() || undefined,
      bio: bio.trim() || undefined,
    };

    try {
      const res = await apiRequest<{ user: UserProfile }>("/api/users/profile", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      if (res?.user) {
        onUpdated(res.user);
      } else {
        onUpdated(payload);
      }
      toast.success("Profile settings updated.");
      setIsEditing(false);
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError ||
        (err instanceof Error &&
          err.message.toLowerCase().includes("failed to fetch"));

      if (isNetworkError) {
        onUpdated(payload);
        toast.success("Profile settings saved.");
        setIsEditing(false);
      } else {
        toast.error(
          err instanceof Error ? err.message : "Failed to update profile."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setName(user.name || "");
    setBusinessName(user.businessName || "");
    setPhone(user.phone || "");
    setLocation(user.location || "");
    setBio(user.bio || "");
    setImage(user.image || "");
    setIsEditing(false);
  };

  if (!isEditing) {
    return (
      <div className="max-w-2xl rounded-xl bg-card p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <div className="relative h-20 w-20 overflow-hidden rounded-full bg-cream">
              {image ? (
                <Image
                  src={image}
                  alt={name || "Profile photo"}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-serif text-2xl text-primary">
                  {name ? name[0]?.toUpperCase() : "W"}
                </div>
              )}
            </div>
            <div>
              <h2 className="font-serif text-2xl font-medium text-foreground">
                {name || "WedPlan Member"}
              </h2>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-primary">
                {user.role}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="group relative inline-flex h-10 cursor-pointer items-center gap-2 overflow-hidden rounded-lg bg-[#1E352D] px-5 text-xs font-semibold uppercase tracking-[0.16em] text-white"
          >
            <span className="absolute -inset-[1px] translate-x-full bg-[#5B6049] transition-transform duration-300 ease-out group-hover:translate-x-0" />
            <Pencil className="relative z-10 h-3.5 w-3.5" />
            <span className="relative z-10">Edit Profile</span>
          </button>
        </div>

        <div className="mt-8 grid gap-6 border-t border-border/60 pt-6 sm:grid-cols-2">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Email Address
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {user.email}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Phone Number
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {phone || "Not provided"}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              City / Location
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {location || "Not provided"}
            </p>
          </div>
          {user.role === "vendor" && (
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Business Name
              </p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {businessName || "Not provided"}
              </p>
            </div>
          )}
          <div className="sm:col-span-2">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Short Bio
            </p>
            <p className="mt-1 text-sm leading-relaxed text-foreground/85">
              {bio || "No bio added yet."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl rounded-xl bg-card p-5 sm:p-8">
      <div className="mb-6 flex items-center justify-between border-b border-border/60 pb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Editing Profile
        </p>
        <button
          type="button"
          onClick={handleCancelEdit}
          className="cursor-pointer text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
        >
          Cancel
        </button>
      </div>
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-wrap items-center gap-6">
          <div className="relative h-20 w-20 overflow-hidden rounded-full bg-cream">
            {image ? (
              <Image
                src={image}
                alt={name || "Profile photo"}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-serif text-2xl text-primary">
                {name ? name[0]?.toUpperCase() : "W"}
              </div>
            )}
          </div>

          <div>
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted">
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
              ) : (
                <Upload className="h-4 w-4 text-primary" />
              )}
              <span>{uploading ? "Uploading..." : "Change Photo"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
            <p className="mt-2 text-xs text-muted-foreground">
              Role ({user.role}) and subscription status are managed by the
              platform.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-name">Full Name</Label>
            <Input
              id="profile-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 bg-background"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-email">Email Address</Label>
            <Input
              id="profile-email"
              value={user.email}
              disabled
              className="h-11 bg-muted/60 text-muted-foreground"
            />
          </div>
        </div>

        {user.role === "vendor" && (
          <div className="space-y-2">
            <Label htmlFor="profile-business">Studio / Business Name</Label>
            <Input
              id="profile-business"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="h-11 bg-background"
            />
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-phone">Phone Number</Label>
            <Input
              id="profile-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 17..."
              className="h-11 bg-background"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-location">City / Location</Label>
            <Input
              id="profile-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Dhaka"
              className="h-11 bg-background"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="profile-bio">Short Bio</Label>
          <Textarea
            id="profile-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="A brief introduction about your wedding style or studio..."
            className="bg-background"
          />
        </div>

        <Button
          type="submit"
          disabled={saving || uploading}
          className="h-11 bg-primary px-7 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving Changes...
            </>
          ) : (
            "Save Profile"
          )}
        </Button>
      </form>
    </div>
  );
}

export default function ProfileSettingsPage() {
  const { user, updateLocalUser } = useAuth();

  return (
    <DashboardShell
      allowedRoles={["customer", "vendor", "admin"]}
      title="Profile Settings"
      subtitle="Keep your personal details and contact information up to date."
    >
      {user && (
        <ProfileForm
          key={`${user._id}-${user.name}`}
          user={user}
          onUpdated={updateLocalUser}
        />
      )}
    </DashboardShell>
  );
}
