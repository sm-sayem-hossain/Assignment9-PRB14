"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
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

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect");
  const { loginWithCredentials, loginWithGoogle } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Please enter both your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const signedInUser = await loginWithCredentials(email.trim(), password);
      toast.success(`Welcome back, ${signedInUser.name}.`);
      router.push(
        redirectTarget || getPostAuthRedirectPath(signedInUser.role)
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Invalid email or password."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-10 sm:px-6 sm:py-16 lg:px-10">
      <div className="grid w-full overflow-hidden rounded-xl bg-card shadow-[0_20px_60px_-24px_rgba(45,36,38,0.12)] lg:grid-cols-12">
        <div className="relative hidden min-h-[520px] lg:col-span-5 lg:block">
          <Image
            src="/images/service-ceremony.jpg"
            alt="Outdoor wedding ceremony"
            fill
            sizes="40vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-plum/85 via-plum/30 to-transparent" />
          <div className="relative z-10 flex h-full flex-col justify-end p-10 text-white">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#E0A79A]">
              Welcome Back
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium leading-tight">
              Return to your{" "}
              <span className="italic font-normal text-[#F4D9D2]">
                celebration
              </span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/85">
              Access your bookings, manage vendor inquiries, or update your
              wedding offerings.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-12 lg:col-span-7">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
            Account Access
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-foreground sm:text-4xl">
            Sign in to WedPlan
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            New to WedPlan?{" "}
            <Link
              href="/sign-up"
              className="font-medium text-primary hover:underline"
            >
              Create an account
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 bg-background"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="h-12 w-full bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                "Sign In"
              )}
            </Button>

            <div className="relative py-2 text-center text-xs uppercase tracking-widest text-muted-foreground">
              <span>or</span>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => loginWithGoogle()}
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

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <Suspense fallback={<main className="flex-1" />}>
        <SignInContent />
      </Suspense>
      <Footer />
    </div>
  );
}
