"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  getDashboardPathForRole,
  useAuth,
} from "@/components/providers/auth-provider";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/sign-in?redirect=/dashboard");
      return;
    }
    router.replace(getDashboardPathForRole(user.role));
  }, [user, loading, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-8">
      <div className="w-full max-w-md space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    </div>
  );
}
