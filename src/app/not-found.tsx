import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
          404
        </p>
        <h1 className="mt-3 font-serif text-5xl font-medium text-foreground">
          Page not found
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
          The page you requested could not be located. Return to our wedding
          directory or homepage.
        </p>
        <div className="mt-8 flex gap-4">
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-11 bg-primary px-6 text-primary-foreground hover:bg-primary/90"
            )}
          >
            Return Home
          </Link>
          <Link
            href="/services"
            className={cn(buttonVariants({ variant: "outline" }), "h-11 px-6")}
          >
            Browse Services
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
