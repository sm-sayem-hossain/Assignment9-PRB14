"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, LayoutDashboard, Settings, LogOut, ChevronDown } from "lucide-react";
import { useState } from "react";
import { useAuth, getDashboardPathForRole } from "@/components/providers/auth-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref = user ? getDashboardPathForRole(user.role) : "/dashboard";

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    router.push("/");
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/services", label: "Browse Services" },
  ];

  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "WP";

  return (
    <header className="sticky top-0 z-50 w-full bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-baseline gap-1 font-serif text-2xl tracking-tight text-foreground sm:text-3xl"
        >
          <span>Wed</span>
          <span className="italic font-normal text-primary transition-colors group-hover:text-foreground">
            Plan
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-9 md:flex">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm tracking-wide transition-colors",
                  active
                    ? "text-primary font-medium"
                    : "text-foreground/75 hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden items-center gap-4 md:flex">
          {loading ? (
            <div className="h-9 w-28 animate-pulse rounded-md bg-muted" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="group relative flex cursor-pointer items-center gap-3 overflow-hidden rounded-full py-1.5 pl-1.5 pr-3 text-left focus:outline-none">
                <span className="absolute -inset-[1px] translate-x-full bg-[#1E352D] transition-transform duration-300 ease-out group-hover:translate-x-0" />
                <Avatar className="relative z-10 h-9 w-9">
                  <AvatarImage src={user.image} alt={user.name} />
                  <AvatarFallback className="bg-[#1E352D]/10 text-xs font-semibold text-[#1E352D] transition-colors duration-300 group-hover:bg-white/20 group-hover:text-white">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="relative z-10 hidden text-left lg:block">
                  <p className="text-sm font-medium leading-none text-foreground transition-colors duration-300 group-hover:text-white">
                    {user.name}
                  </p>
                  <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#5B6049] transition-colors duration-300 group-hover:text-[#D7E2C8]">
                    {user.role}
                  </p>
                </div>
                <ChevronDown className="relative z-10 h-4 w-4 text-muted-foreground transition-colors duration-300 group-hover:text-white" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={10}
                className="w-64 rounded-2xl border border-[#E2E6DE] bg-white p-2 shadow-[0_24px_60px_-20px_rgba(24,27,25,0.22)]"
              >
                <div className="flex items-center gap-3 rounded-xl bg-[#F5F6F3] px-3 py-3">
                  <Avatar className="h-9 w-9 shrink-0">
                    <AvatarImage src={user.image} alt={user.name} />
                    <AvatarFallback className="bg-[#1E352D] text-xs font-medium text-white">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="mt-2 space-y-1">
                  <DropdownMenuItem
                    onClick={() => router.push(dashboardHref)}
                    className="cursor-pointer gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground focus:bg-[#F5F6F3]"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#5B6049]" />
                    <span>Dashboard</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => router.push("/profile")}
                    className="cursor-pointer gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground focus:bg-[#F5F6F3]"
                  >
                    <Settings className="h-4 w-4 text-[#5B6049]" />
                    <span>Profile Settings</span>
                  </DropdownMenuItem>
                </div>

                <DropdownMenuSeparator className="my-2 bg-[#E8EAE6]" />

                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#B44848] focus:bg-[#B44848]/10 focus:text-[#B44848]"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-10 rounded-full bg-[#1E352D] px-6 text-xs font-medium uppercase tracking-[0.14em] text-white shadow-none transition-colors hover:bg-[#5B6049]"
                )}
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-background p-6">
              <SheetHeader className="text-left">
                <SheetTitle className="font-serif text-2xl">
                  Wed<span className="italic font-normal text-primary">Plan</span>
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-2">
                {navLinks.map((link) => {
                  const active =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "rounded-xl px-3 py-2.5 text-base font-medium transition-colors active:bg-muted",
                        active
                          ? "bg-[#ECEFE9] text-[#1E352D]"
                          : "text-foreground/85 hover:bg-muted/60 hover:text-primary"
                      )}
                    >
                      {link.label}
                    </Link>
                  );
                })}
                <div className="my-2 h-px bg-border" />
                {user ? (
                  <>
                    <div className="flex items-center gap-3 rounded-xl bg-[#ECEFE9]/65 p-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={user.image} alt={user.name} />
                        <AvatarFallback className="bg-primary/15 text-xs text-primary">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {user.name}
                        </p>
                        <p className="text-xs uppercase tracking-wider text-muted-foreground">
                          {user.role}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={dashboardHref}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted/60 hover:text-primary active:bg-muted"
                    >
                      <LayoutDashboard className="h-4 w-4 text-primary" />
                      Dashboard
                    </Link>
                    <Link
                      href="/profile"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted/60 hover:text-primary active:bg-muted"
                    >
                      <Settings className="h-4 w-4 text-primary" />
                      Profile Settings
                    </Link>
                    <Button
                      variant="ghost"
                      onClick={handleLogout}
                      className="justify-start rounded-xl px-3 py-2.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </Button>
                  </>
                ) : (
                  <div className="flex flex-col gap-3">
                    <Link
                      href="/sign-in"
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "w-full"
                      )}
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/sign-up"
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants({ variant: "default" }),
                        "w-full bg-primary text-primary-foreground hover:bg-primary/90"
                      )}
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
