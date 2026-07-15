"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, Search, Settings2, ShoppingCart } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useCart } from "@/stores/cart";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { NavbarSearch } from "@/components/layout/navbar-search";

/**
 * Premium industrial sticky navbar.
 * - Sticky top with backdrop blur + semi-transparent bg + border-bottom.
 * - Left: logo (amber-bordered square + Settings2 icon + bold name + tagline).
 * - Center (desktop): nav links with active state via usePathname.
 * - Right: theme toggle, "Inquiry Cart" button with badge, primary WhatsApp CTA.
 * - Mobile: hamburger opens Sheet (side="left") with nav + cart + whatsapp.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const openCart = useCart((s) => s.openCart);
  const totalQty = useCart((s) => s.totalQty);

  const [mounted, setMounted] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Detect scroll position for glassmorphism effect
  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile sheet on route change.
  React.useEffect(() => {
    setMobileOpen(false);
    setMobileSearchOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const whatsappUrl = `https://wa.me/${siteConfig.whatsappNumber}`;

  return (
    <header className={cn(
      "sticky top-0 z-50 w-full border-b transition-all duration-300",
      scrolled
        ? "glass border-border/50 shadow-sm"
        : "border-border bg-background/80 backdrop-blur-md",
    )}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* ===== Left: Logo ===== */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 rounded-md"
          aria-label={`${siteConfig.legalName} — beranda`}
        >
          <span className="flex size-10 items-center justify-center rounded-md border border-[var(--accent-amber)]/60 bg-primary">
            <Settings2 className="size-5 text-amber-accent" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
              CV.
            </span>
            <span className="text-base font-bold tracking-tight text-foreground">
              DUTA ENGINEERING
            </span>
            <span className="hidden text-[10px] text-muted-foreground sm:block">
              General Supplier &amp; Contractor
            </span>
          </span>
        </Link>

        {/* ===== Center: Desktop nav ===== */}
        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Navigasi utama"
        >
          {siteConfig.nav.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
                {active ? (
                  <span
                    className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-[var(--accent-amber)]"
                    aria-hidden="true"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* ===== Right: actions ===== */}
        <div className="flex items-center gap-2">
          {/* Desktop search */}
          <NavbarSearch className="hidden w-56 lg:block xl:w-64" />

          <ThemeToggle />

          {/* Mobile search toggle */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Cari"
            aria-expanded={mobileSearchOpen}
            onClick={() => setMobileSearchOpen((v) => !v)}
          >
            <Search className="size-5" aria-hidden="true" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => openCart()}
            className="relative h-9 border-border/60 bg-background/60 backdrop-blur"
            aria-label={`Inquiry cart${mounted && totalQty > 0 ? ` (${totalQty} item)` : ""}`}
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Inquiry Cart</span>
            {mounted && totalQty > 0 ? (
              <span
                className="absolute -right-2 -top-2 flex min-w-5 items-center justify-center rounded-full bg-[var(--accent-amber)] px-1 text-[11px] font-bold leading-5 text-[oklch(0.18_0.02_255)] shadow-sm"
                aria-hidden="true"
              >
                {totalQty > 99 ? "99+" : totalQty}
              </span>
            ) : null}
          </Button>

          <Button
            asChild
            size="sm"
            className="hidden bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] hover:bg-[var(--accent-amber)] sm:inline-flex"
          >
            <Link
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              WhatsApp
            </Link>
          </Button>

          {/* Mobile hamburger */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Buka menu navigasi"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="size-5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* ===== Mobile search bar (toggle) ===== */}
      {mobileSearchOpen ? (
        <div className="border-t border-border bg-background px-4 py-3 md:hidden">
          <NavbarSearch className="w-full" />
        </div>
      ) : null}

      {/* ===== Mobile nav sheet ===== */}
      <Sheet
        open={mobileOpen}
        onOpenChange={(o) => setMobileOpen(o)}
      >
        <SheetContent side="left" className="w-full flex flex-col gap-0 p-0 sm:max-w-xs">
          <SheetHeader className="gap-2 border-b border-border pr-12">
            <SheetTitle className="flex items-center gap-2 text-base">
              <span className="flex size-8 items-center justify-center rounded-md border border-[var(--accent-amber)]/60 bg-primary">
                <Settings2 className="size-4 text-amber-accent" aria-hidden="true" />
              </span>
              DUTA ENGINEERING
            </SheetTitle>
            <SheetDescription className="sr-only">
              Navigasi mobile CV. DUTA ENGINEERING.
            </SheetDescription>
          </SheetHeader>

          <nav
            className="flex flex-1 flex-col gap-1 p-4"
            aria-label="Navigasi mobile"
          >
            {siteConfig.nav.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-accent text-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex flex-col gap-2 border-t border-border p-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openCart();
              }}
              className="btn-outline-industrial w-full"
            >
              <ShoppingCart className="size-4" aria-hidden="true" />
              Inquiry Cart
              {mounted && totalQty > 0 ? (
                <span className="ml-1 inline-flex min-w-5 items-center justify-center rounded-full bg-[var(--accent-amber)] px-1 text-[11px] font-bold leading-5 text-[oklch(0.18_0.02_255)]">
                  {totalQty > 99 ? "99+" : totalQty}
                </span>
              ) : null}
            </button>
            <Button
              asChild
              className="bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] hover:bg-[var(--accent-amber)]"
            >
              <Link
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                WhatsApp
              </Link>
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
