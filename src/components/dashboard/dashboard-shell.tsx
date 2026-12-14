"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Briefcase,
  CalendarCheck,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Receipt,
  Mail,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  getDashboardPathForRole,
  useAuth,
} from "@/components/providers/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import type { UserRole } from "@/types";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    {
      href: "/dashboard/customer/bookings",
      label: "My Bookings",
      icon: CalendarCheck,
    },
    { href: "/profile", label: "Profile Settings", icon: Settings },
  ],
  vendor: [
    { href: "/dashboard/vendor", label: "Overview", icon: LayoutDashboard },
    {
      href: "/dashboard/vendor/services",
      label: "My Services",
      icon: Briefcase,
    },
    {
      href: "/dashboard/vendor/add-service",
      label: "Add Service",
      icon: PlusCircle,
    },
    {
      href: "/dashboard/vendor/bookings",
      label: "Booking Requests",
      icon: CalendarCheck,
    },
    {
      href: "/dashboard/vendor/subscription",
      label: "Subscription",
      icon: CreditCard,
    },
    { href: "/profile", label: "Profile Settings", icon: Settings },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    {
      href: "/dashboard/admin/services",
      label: "Manage Services",
      icon: ShieldCheck,
    },
    {
      href: "/dashboard/admin/transactions",
      label: "Transactions",
      icon: Receipt,
    },
    {
      href: "/dashboard/admin/subscribers",
      label: "Subscribers",
      icon: Mail,
    },
    { href: "/profile", label: "Profile Settings", icon: Settings },
  ],
};

function SidebarContent({
  user,
  navItems,
  pathname,
  initials,
  onNavigate,
  onLogout,
}: {
  user: NonNullable<ReturnType<typeof useAuth>["user"]>;
  navItems: NavItem[];
  pathname: string;
  initials: string;
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-2">
        <Link
          href="/"
          className="inline-flex items-baseline gap-1 font-serif text-3xl tracking-tight text-foreground"
        >
          <span>Wed</span>
          <span className="italic font-normal text-primary">Plan</span>
        </Link>
        <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          {user.role} Workspace
        </p>
      </div>

      <nav className="mt-10 flex-1 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === `/dashboard/${user.role}`
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-card text-primary shadow-xs"
                  : "text-foreground/75 hover:bg-card/60 hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 pt-6">
        <Link
          href="/services"
          onClick={onNavigate}
          className="mb-4 block rounded-lg bg-card/70 px-3.5 py-2.5 text-xs font-medium text-foreground/80 transition-colors hover:bg-card hover:text-primary"
        >
          Browse Public Directory
        </Link>

        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar className="h-9 w-9">
            <AvatarImage src={user.image} alt={user.name} />
            <AvatarFallback className="bg-primary/15 text-xs text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {user.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>

        <Button
          variant="ghost"
          onClick={onLogout}
          className="mt-2 w-full justify-start gap-2.5 px-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </Button>
      </div>
    </div>
  );
}

export function DashboardShell({
  allowedRoles,
  title,
  subtitle,
  children,
}: {
  allowedRoles: UserRole[];
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/sign-in?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.isBlocked) {
      toast.error("Your account has been suspended.");
      logout();
      router.replace("/sign-in");
      return;
    }
    if (!allowedRoles.includes(user.role)) {
      toast.error("You do not have permission to view that dashboard.");
      router.replace(getDashboardPathForRole(user.role));
    }
  }, [loading, user, allowedRoles, pathname, router, logout]);

  if (loading || !user || !allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-screen bg-background">
        <aside className="hidden w-64 bg-cream p-6 lg:block">
          <Skeleton className="h-8 w-32" />
          <div className="mt-10 space-y-3">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Skeleton key={idx} className="h-10 w-full rounded-md" />
            ))}
          </div>
        </aside>
        <main className="flex-1 p-8 lg:p-12">
          <Skeleton className="h-10 w-64" />
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-32 rounded-xl" />
            ))}
          </div>
        </main>
      </div>
    );
  }

  const navItems = NAV_BY_ROLE[user.role] || [];
  const initials =
    user.name
      ?.split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "WP";

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 bg-cream px-5 py-8 lg:block">
        <div className="sticky top-8 h-[calc(100vh-4rem)]">
          <SidebarContent
            user={user}
            navItems={navItems}
            pathname={pathname}
            initials={initials}
            onLogout={handleLogout}
          />
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border/50 bg-cream/95 px-4 backdrop-blur-md lg:hidden">
          <Link href="/" className="font-serif text-2xl text-foreground">
            Wed<span className="italic font-normal text-primary">Plan</span>
          </Link>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 bg-cream p-6">
              <SheetHeader className="sr-only">
                <SheetTitle>Dashboard Navigation</SheetTitle>
              </SheetHeader>
              <SidebarContent
                user={user}
                navItems={navItems}
                pathname={pathname}
                initials={initials}
                onNavigate={() => setMobileOpen(false)}
                onLogout={handleLogout}
              />
            </SheetContent>
          </Sheet>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10 lg:px-10 lg:py-12">
          <div className="mb-6 sm:mb-10">
            <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {subtitle}
              </p>
            )}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
