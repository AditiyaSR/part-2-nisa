import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Settings2,
} from "lucide-react";
import { siteConfig } from "@/config/site";

const productLinks = [
  { label: "Produk", href: "/products" },
  { label: "Layanan", href: "/services" },
  { label: "Tentang Kami", href: "/about" },
  { label: "Kontak", href: "/contact" },
];

const categoryLinks = [
  { label: "Mechanical Seal", href: "/products?category=mechanical-seal" },
  { label: "Industrial Pump", href: "/products?category=industrial-pump" },
  {
    label: "Spare Part Mesin Industri",
    href: "/products?category=spare-part-mesin-industri",
  },
  { label: "Welding Alloys", href: "/products?category=welding-alloys" },
];

/**
 * Premium industrial footer.
 *
 * Structure:
 *  - Top accent stripe (diagonal amber)
 *  - CTA band (quick WhatsApp inquiry prompt)
 *  - 4-column grid (identity, produk & layanan, kategori, kontak)
 *  - Bottom bar (copyright + tagline + back-to-top hint)
 *
 * Sticky-to-bottom behavior is handled by the (public) layout wrapper
 * (min-h-screen flex flex-col + mt-auto on footer).
 */
export function SiteFooter() {
  const year = new Date().getFullYear();
  const whatsappUrl = `https://wa.me/${siteConfig.whatsappNumber}`;
  const phoneDisplay = siteConfig.whatsappNumber;

  return (
    <footer className="mt-auto bg-primary text-primary-foreground">
      {/* ===== Top accent stripe ===== */}
      <div className="h-1 bg-diagonal-stripes opacity-60" aria-hidden="true" />

      {/* ===== CTA band ===== */}
      <div className="border-b border-primary-foreground/10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold text-primary-foreground">
              Butuh mechanical seal, pump, atau spare part mesin industri?
            </p>
            <p className="text-xs text-primary-foreground/70">
              Kirim inquiry via WhatsApp — tim teknis kami siap membantu.
            </p>
          </div>
          <Link
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex shrink-0 items-center gap-2 rounded-md bg-[var(--accent-amber)] px-4 py-2 text-sm font-semibold text-[oklch(0.18_0.02_255)] transition-all hover:shadow-lg hover:shadow-[var(--accent-amber)]/30"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Chat via WhatsApp
            <ArrowRight
              className="size-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>

      {/* ===== Main footer grid ===== */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* ===== Col 1: Company identity ===== */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-md border border-[var(--accent-amber)]/60 bg-primary-foreground/10">
                <Settings2 className="size-5 text-amber-accent" aria-hidden="true" />
              </span>
              <div className="flex flex-col leading-none">
                <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-primary-foreground/60">
                  CV.
                </span>
                <span className="text-base font-bold tracking-tight text-primary-foreground">
                  DUTA ENGINEERING
                </span>
              </div>
            </div>

            <p className="text-sm font-medium text-primary-foreground/90">
              General Supplier and Contractor
            </p>
            <p className="text-xs text-primary-foreground/70">
              Berkarya di industri sejak {siteConfig.establishedYear}.
            </p>
            <p className="text-xs leading-relaxed text-primary-foreground/70">
              Supplier, perdagangan, pembuatan, repair, dan maintenance komponen
              serta mesin industri. Mechanical Seal Made in Japan, Industrial
              Pump, Repair &amp; Overhaul, Spare Part Mesin Industri.
            </p>
          </div>

          {/* ===== Col 2: Produk & Layanan ===== */}
          <nav aria-label="Produk dan Layanan">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground/60">
              Produk &amp; Layanan
            </h3>
            <ul className="mt-4 flex flex-col gap-2.5">
              {productLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="animated-underline inline-flex items-center text-sm text-primary-foreground/80 transition-colors hover:text-amber-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* ===== Col 3: Kategori ===== */}
          <nav aria-label="Kategori produk">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground/60">
              Kategori
            </h3>
            <ul className="mt-4 flex flex-col gap-2.5">
              {categoryLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="animated-underline inline-flex items-center text-sm text-primary-foreground/80 transition-colors hover:text-amber-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* ===== Col 4: Kontak ===== */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground/60">
              Kontak
            </h3>
            <ul className="mt-4 flex flex-col gap-3">
              <li className="flex items-start gap-2.5">
                <span className="flex size-6 shrink-0 items-center justify-center rounded bg-primary-foreground/10">
                  <Phone className="size-3.5 text-amber-accent" aria-hidden="true" />
                </span>
                <a
                  href={`tel:${phoneDisplay}`}
                  className="text-sm text-primary-foreground/80 transition-colors hover:text-amber-accent"
                >
                  {phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex size-6 shrink-0 items-center justify-center rounded bg-primary-foreground/10">
                  <Mail className="size-3.5 text-amber-accent" aria-hidden="true" />
                </span>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="break-all text-sm text-primary-foreground/80 transition-colors hover:text-amber-accent"
                >
                  {siteConfig.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex size-6 shrink-0 items-center justify-center rounded bg-primary-foreground/10">
                  <MessageCircle className="size-3.5 text-amber-accent" aria-hidden="true" />
                </span>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary-foreground/80 transition-colors hover:text-amber-accent"
                >
                  Chat WhatsApp
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex size-6 shrink-0 items-center justify-center rounded bg-primary-foreground/10">
                  <Clock className="size-3.5 text-amber-accent" aria-hidden="true" />
                </span>
                <span className="text-sm text-primary-foreground/80">
                  {siteConfig.workingHours}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex size-6 shrink-0 items-center justify-center rounded bg-primary-foreground/10">
                  <MapPin className="size-3.5 text-amber-accent" aria-hidden="true" />
                </span>
                <span className="text-sm text-primary-foreground/80">
                  {siteConfig.address}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ===== Bottom bar ===== */}
      <div className="border-t border-primary-foreground/15">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 sm:flex-row sm:px-6 lg:px-8">
          <p className="text-xs text-primary-foreground/70">
            &copy; {year} CV. DUTA ENGINEERING. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <p className="text-xs text-primary-foreground/60">
              General Supplier &amp; Contractor
            </p>
            <span
              className="hidden h-3 w-px bg-primary-foreground/20 sm:block"
              aria-hidden="true"
            />
            <Link
              href="/admin/login"
              className="text-xs text-primary-foreground/40 transition-colors hover:text-amber-accent"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
