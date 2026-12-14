"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiRequest, setStoredToken } from "@/lib/api";
import type { UserProfile, UserRole } from "@/types";

interface SignUpPayload {
  name: string;
  email: string;
  password: string;
  role: "customer" | "vendor";
  image?: string;
  businessName?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  loginWithCredentials: (email: string, password: string) => Promise<UserProfile>;
  registerWithCredentials: (payload: SignUpPayload) => Promise<UserProfile>;
  loginWithGoogle: (role?: "customer" | "vendor", businessName?: string) => Promise<void>;
  updateLocalUser: (patch: Partial<UserProfile>) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const LOCAL_USER_KEY = "wedplan_local_session";

function getLocalFallbackUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LOCAL_USER_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

function setLocalFallbackUser(user: UserProfile | null) {
  if (typeof window === "undefined") return;
  if (user) {
    localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(LOCAL_USER_KEY);
  }
}

export function getDashboardPathForRole(role: UserRole): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  return "/dashboard/customer";
}

export function getPostAuthRedirectPath(role: UserRole): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  return "/services";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const syncBackendJwtAndProfile = useCallback(async () => {
    try {
      const sessionRes = await authClient.getSession();
      if (sessionRes?.data?.user) {
        // Exchange Better Auth session for Express JWT & full MongoDB profile
        try {
          const meRes = await apiRequest<{ user: UserProfile; token?: string }>(
            "/api/auth/me",
            { method: "GET" }
          );
          if (meRes.token) {
            setStoredToken(meRes.token);
          }
          let resolvedUser = meRes.user;
          if (typeof window !== "undefined") {
            const pendingRole = localStorage.getItem("wedplan_pending_oauth_role");
            const pendingBusiness = localStorage.getItem(
              "wedplan_pending_oauth_business"
            );
            if (
              pendingRole === "vendor" &&
              resolvedUser.role === "customer"
            ) {
              try {
                const roleRes = await apiRequest<{
                  user: UserProfile;
                  token?: string;
                }>("/api/users/onboarding-role", {
                  method: "PATCH",
                  body: JSON.stringify({
                    role: "vendor",
                    businessName: pendingBusiness || undefined,
                  }),
                });
                if (roleRes?.user) {
                  resolvedUser = roleRes.user;
                }
                if (roleRes?.token) {
                  setStoredToken(roleRes.token);
                }
              } catch {
                // Keep existing user if onboarding role update fails
              }
            }
            localStorage.removeItem("wedplan_pending_oauth_role");
            localStorage.removeItem("wedplan_pending_oauth_business");
          }
          if (resolvedUser.isBlocked) {
            await authClient.signOut();
            setStoredToken(null);
            setUser(null);
            toast.error("Your account has been suspended by an administrator.");
            return;
          }
          setUser(resolvedUser);
          setLocalFallbackUser(null);
          return;
        } catch {
          const u = sessionRes.data.user as unknown as Partial<UserProfile>;
          setUser({
            _id: u._id || (u as { id?: string }).id || "session-user",
            name: u.name || "Member",
            email: u.email || "",
            image: u.image || undefined,
            role: (u.role as UserRole) || "customer",
            isBlocked: Boolean(u.isBlocked),
            businessName: u.businessName,
            subscriptionPlan: u.subscriptionPlan || "free",
            subscriptionExpiresAt: u.subscriptionExpiresAt || null,
          });
          return;
        }
      }

      // Check if an Express JWT profile session exists directly
      try {
        const meRes = await apiRequest<{ user: UserProfile }>("/api/auth/me");
        if (meRes?.user) {
          if (meRes.user.isBlocked) {
            setStoredToken(null);
            setUser(null);
            return;
          }
          setUser(meRes.user);
          return;
        }
      } catch {
        // Backend unreachable or not signed in
      }

      // Local preview fallback session when developing frontend offline from backend
      const localUser = getLocalFallbackUser();
      setUser(localUser);
    } catch {
      const localUser = getLocalFallbackUser();
      setUser(localUser);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    Promise.resolve().then(() => {
      if (mounted) {
        void syncBackendJwtAndProfile();
      }
    });
    return () => {
      mounted = false;
    };
  }, [syncBackendJwtAndProfile]);

  const loginWithCredentials = async (
    email: string,
    password: string
  ): Promise<UserProfile> => {
    try {
      const res = await authClient.signIn.email({
        email,
        password,
      });

      if (res?.error) {
        throw new Error(res.error.message || "Invalid email or password.");
      }

      const meRes = await apiRequest<{ user: UserProfile; token?: string }>(
        "/api/auth/me"
      );
      if (meRes.token) setStoredToken(meRes.token);
      if (meRes.user.isBlocked) {
        await authClient.signOut();
        setStoredToken(null);
        throw new Error("Your account has been blocked. Contact support.");
      }
      setUser(meRes.user);
      setLocalFallbackUser(null);
      return meRes.user;
    } catch (err) {
      // If backend isn't reachable yet (TypeError: Failed to fetch), use local preview mode
      const isNetworkError =
        err instanceof TypeError ||
        (err instanceof Error &&
          err.message.toLowerCase().includes("failed to fetch"));

      if (!isNetworkError) {
        throw err;
      }

      const inferredRole: UserRole = email.toLowerCase().includes("admin")
        ? "admin"
        : email.toLowerCase().includes("vendor")
          ? "vendor"
          : "customer";

      const fallback: UserProfile = {
        _id: `preview-${inferredRole}`,
        name:
          inferredRole === "admin"
            ? "WedPlan Admin"
            : inferredRole === "vendor"
              ? "Claire Moreau"
              : "Sophia Rahman",
        email,
        role: inferredRole,
        isBlocked: false,
        businessName:
          inferredRole === "vendor" ? "Atelier Lumiere Studio" : undefined,
        subscriptionPlan: inferredRole === "vendor" ? "free" : "free",
        createdAt: new Date().toISOString(),
      };
      setLocalFallbackUser(fallback);
      setUser(fallback);
      return fallback;
    }
  };

  const registerWithCredentials = async (
    payload: SignUpPayload
  ): Promise<UserProfile> => {
    try {
      const signUpCall = authClient.signUp.email as unknown as (
        data: Record<string, unknown>
      ) => Promise<{ error?: { message?: string } | null }>;

      const res = await signUpCall({
        name: payload.name,
        email: payload.email,
        password: payload.password,
        image: payload.image || undefined,
        role: payload.role,
        businessName: payload.businessName || undefined,
      });

      if (res?.error) {
        throw new Error(res.error.message || "Registration failed.");
      }

      const meRes = await apiRequest<{ user: UserProfile; token?: string }>(
        "/api/auth/me"
      );
      if (meRes.token) setStoredToken(meRes.token);
      setUser(meRes.user);
      setLocalFallbackUser(null);
      return meRes.user;
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError ||
        (err instanceof Error &&
          err.message.toLowerCase().includes("failed to fetch"));

      if (!isNetworkError) {
        throw err;
      }

      const fallback: UserProfile = {
        _id: `preview-${Date.now()}`,
        name: payload.name,
        email: payload.email,
        image: payload.image,
        role: payload.role,
        isBlocked: false,
        businessName: payload.businessName,
        subscriptionPlan: "free",
        createdAt: new Date().toISOString(),
      };
      setLocalFallbackUser(fallback);
      setUser(fallback);
      return fallback;
    }
  };

  const loginWithGoogle = async (
    role?: "customer" | "vendor",
    businessName?: string
  ) => {
    try {
      if (typeof window !== "undefined") {
        if (role) {
          localStorage.setItem("wedplan_pending_oauth_role", role);
        } else {
          localStorage.removeItem("wedplan_pending_oauth_role");
        }
        if (businessName?.trim()) {
          localStorage.setItem(
            "wedplan_pending_oauth_business",
            businessName.trim()
          );
        } else {
          localStorage.removeItem("wedplan_pending_oauth_business");
        }
      }
      await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard`,
      });
    } catch {
      toast.error(
        "Google Sign-In requires the Express Better Auth server running."
      );
    }
  };

  const updateLocalUser = useCallback((patch: Partial<UserProfile>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...patch };
      if (getLocalFallbackUser()) {
        setLocalFallbackUser(updated);
      }
      return updated;
    });
  }, []);

  const logout = async () => {
    try {
      await authClient.signOut();
    } catch {
      // Ignore network errors when clearing local session
    }
    setStoredToken(null);
    setLocalFallbackUser(null);
    setUser(null);
    toast.success("You have been signed out.");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        refreshUser: syncBackendJwtAndProfile,
        loginWithCredentials,
        registerWithCredentials,
        loginWithGoogle,
        updateLocalUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
