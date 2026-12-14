"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import {
  getPostAuthRedirectPath,
  useAuth,
} from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uploadImageToImgBB } from "@/lib/imgbb";
import { cn } from "@/lib/utils";

function SignUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect");
  const { registerWithCredentials, loginWithGoogle } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"customer" | "vendor">("customer");
  const [businessName, setBusinessName] = useState("");
  const [profileImageUrl, setProfileImageUrl] = useState<string>("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validatePassword = (pwd: string): string | null => {
    if (pwd.length < 6) {
      return "Password must be at least 6 characters long.";
    }
    if (!/[A-Z]/.test(pwd)) {
      return "Password must include at least one uppercase letter.";
    }
    if (!/[a-z]/.test(pwd)) {
      return "Password must include at least one lowercase letter.";
    }
    return null;
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const url = await uploadImageToImgBB(file);
      setProfileImageUrl(url);
      toast.success("Profile photo uploaded.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to upload profile photo."
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Please enter your full name and email address.");
      return;
    }

    const pwdError = validatePassword(password);
    if (pwdError) {
      toast.error(pwdError);
      return;
    }

    if (role === "vendor" && !businessName.trim()) {
      toast.error("Please enter your studio or business name.");
      return;
    }

    setSubmitting(true);
    try {
      const signedUpUser = await registerWithCredentials({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        image: profileImageUrl || undefined,
        businessName: role === "vendor" ? businessName.trim() : undefined,
      });
      toast.success("Welcome to WedPlan. Your account is ready.");
      router.push(
        redirectTarget || getPostAuthRedirectPath(signedUpUser.role)
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not create account."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-6 sm:py-14 lg:px-10">
      <div className="grid w-full overflow-hidden rounded-xl bg-card shadow-[0_20px_60px_-24px_rgba(45,36,38,0.12)] lg:grid-cols-12">
        {/* Visual Editorial Left Panel */}
        <div className="relative hidden min-h-[600px] lg:col-span-5 lg:block">
          <Image
            src="/images/service-couple-2.jpg"
            alt="Wedding couple embracing"
            fill
            sizes="40vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-plum/85 via-plum/30 to-transparent" />
          <div className="relative z-10 flex h-full flex-col justify-end p-10 text-white">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#E0A79A]">
              WedPlan Collective
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium leading-tight">
              Begin planning with{" "}
              <span className="italic font-normal text-[#F4D9D2]">grace</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/85">
              Join as a couple to curate your dream vendor team, or register as
              an artisan studio to showcase your wedding craft.
            </p>
          </div>
        </div>

        {/* Form Panel */}
        <div className="p-6 sm:p-12 lg:col-span-7">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
            Create Account
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-foreground sm:text-4xl">
            Sign up for WedPlan
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-medium text-primary hover:underline"
            >
              Sign in here
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {/* Role Toggle (Customer / Vendor only) */}
            <div>
              <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Account Role
              </Label>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {(
                  [
                    {
                      id: "customer",
                      title: "Customer",
                      desc: "Planning a wedding",
                    },
                    {
                      id: "vendor",
                      title: "Vendor",
                      desc: "Offering wedding services",
                    },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setRole(option.id)}
                    className={cn(
                      "rounded-lg p-4 text-left transition-all cursor-pointer",
                      role === option.id
                        ? "bg-primary/10 ring-1 ring-primary"
                        : "bg-background hover:bg-muted/70"
                    )}
                  >
                    <p className="font-serif text-xl font-medium text-foreground">
                      {option.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {option.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Sophia Rahman"
                  className="h-11 bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sophia@example.com"
                  className="h-11 bg-background"
                />
              </div>
            </div>

            {role === "vendor" && (
              <div className="space-y-2">
                <Label htmlFor="businessName">Studio / Business Name</Label>
                <Input
                  id="businessName"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Atelier Lumiere Studio"
                  className="h-11 bg-background"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 chars, 1 uppercase & 1 lowercase"
                  className="h-11 bg-background pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                Minimum 6 characters, including one uppercase and one lowercase
                letter.
              </p>
            </div>

            {/* Optional Profile Image Upload */}
            <div className="space-y-2">
              <Label>Profile Photo (Optional)</Label>
              <div className="flex items-center gap-4">
                <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted">
                  {uploadingImage ? (
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  ) : (
                    <Upload className="h-4 w-4 text-primary" />
                  )}
                  <span>
                    {uploadingImage ? "Uploading..." : "Upload Image"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={uploadingImage}
                  />
                </label>
                {profileImageUrl && (
                  <div className="relative h-11 w-11 overflow-hidden rounded-full bg-muted">
                    <Image
                      src={profileImageUrl}
                      alt="Profile preview"
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
              </div>
            </div>

            <Button
              type="submit"
              disabled={submitting || uploadingImage}
              className="h-12 w-full bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </Button>

            <div className="relative py-2 text-center text-xs uppercase tracking-widest text-muted-foreground">
              <span>or</span>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => loginWithGoogle(role, businessName)}
              className="h-11 w-full bg-background text-sm font-medium hover:bg-muted"
            >
              Continue with Google
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <Suspense fallback={<main className="flex-1" />}>
        <SignUpContent />
      </Suspense>
      <Footer />
    </div>
  );
}
