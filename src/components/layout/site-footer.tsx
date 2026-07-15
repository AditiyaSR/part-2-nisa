import * as React from "react";
import Link from "next/link";
import {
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
 * Premium industrial footer (dark navy band, bg-primary text-primary-foreground).
 * 4 columns: company identity, produk & layanan, kategori, kontak.
 * Bottom bar: copyright + tagline.
 *
 * Sticky-to-bottom behavior is handled by the (public) layout wrapper
 * (min-h-screen flex flex-col + mt-auto on footer). This component just
 * renders its content.
 */
export function SiteFooter() {
  const year = new Date().getFullYear();
  const whatsappUrl = `https://wa.me/${siteConfig.whatsappNumber}`;
  const phoneDisplay = siteConfig.whatsappNumber;

  return (
    <footer className="mt-auto border-t border-border bg-primary text-primary-foreground">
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
                    className="text-sm text-primary-foreground/80 transition-colors hover:text-amber-accent"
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
                    className="text-sm text-primary-foreground/80 transition-colors hover:text-amber-accent"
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
                <Phone
                  className="mt-0.5 size-4 shrink-0 text-amber-accent"
                  aria-hidden="true"
                />
                <a
                  href={`tel:${phoneDisplay}`}
                  className="text-sm text-primary-foreground/80 transition-colors hover:text-amber-accent"
                >
                  {phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail
                  className="mt-0.5 size-4 shrink-0 text-amber-accent"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="break-all text-sm text-primary-foreground/80 transition-colors hover:text-amber-accent"
                >
                  {siteConfig.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle
                  className="mt-0.5 size-4 shrink-0 text-amber-accent"
                  aria-hidden="true"
                />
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
                <Clock
                  className="mt-0.5 size-4 shrink-0 text-amber-accent"
                  aria-hidden="true"
                />
                <span className="text-sm text-primary-foreground/80">
                  {siteConfig.workingHours}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-amber-accent"
                  aria-hidden="true"
                />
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
          <p className="text-xs text-primary-foreground/60">
            General Supplier &amp; Contractor
          </p>
        </div>
      </div>
    </footer>
  );
}
