import * as React from "react";
import Link from "next/link";
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { db } from "@/lib/db";
import { siteConfig } from "@/config/site";
import type { CompanyProfile, SiteSettings } from "@/types";
import { ContactForm } from "@/components/public/contact-form";

/**
 * Contact page — server component.
 *
 * Renders ONLY what's in `companyProfile` / `siteSettings` (with sensible
 * fallbacks to siteConfig). Map iframe is rendered only if
 * `companyProfile.mapEmbedUrl` is non-empty.
 */
export default async function ContactPage() {
  const [profileRow, settingsRow] = await Promise.all([
    db.companyProfile.findUnique({ where: { id: "singleton" } }),
    db.siteSettings.findUnique({ where: { id: "singleton" } }),
  ]);

  const companyProfile: CompanyProfile | null = profileRow
    ? {
        id: profileRow.id,
        name: profileRow.name,
        tagline: profileRow.tagline,
        about: profileRow.about,
        vision: profileRow.vision,
        mission: profileRow.mission,
        establishedYear: profileRow.establishedYear,
        address: profileRow.address,
        phone: profileRow.phone,
        whatsapp: profileRow.whatsapp,
        email: profileRow.email,
        workingHours: profileRow.workingHours,
        mapEmbedUrl: profileRow.mapEmbedUrl,
      }
    : null;

  const siteSettings: SiteSettings | null = settingsRow
    ? {
        id: settingsRow.id,
        siteName: settingsRow.siteName,
        logoText: settingsRow.logoText,
        whatsappNumber: settingsRow.whatsappNumber,
        email: settingsRow.email,
        address: settingsRow.address,
        metaTitle: settingsRow.metaTitle,
        metaDescription: settingsRow.metaDescription,
        metaKeywords: settingsRow.metaKeywords,
        ogImage: settingsRow.ogImage,
      }
    : null;

  // Resolve final display values with sensible fallbacks.
  const whatsappNumber =
    companyProfile?.whatsapp ||
    siteSettings?.whatsappNumber ||
    siteConfig.whatsappNumber;
  const whatsappUrl = `https://wa.me/${whatsappNumber}`;

  const emailValue =
    companyProfile?.email || siteSettings?.email || siteConfig.email;
  const addressValue =
    companyProfile?.address || siteSettings?.address || siteConfig.address;
  const workingHoursValue =
    companyProfile?.workingHours || siteConfig.workingHours;
  const phoneValue = companyProfile?.phone || "";

  // Map embed (only render if non-empty — never invent one).
  const mapEmbedUrl = companyProfile?.mapEmbedUrl?.trim() || "";

  return (
    <>
      {/* ===== Page header ===== */}
      <section className="border-b border-border bg-card/50 py-12 md:py-16">
        <div className="container mx-auto px-4 md:px-6">
          <span className="section-eyebrow">
            <span
              className="inline-block h-px w-6 bg-[var(--accent-amber)]"
              aria-hidden="true"
            />
            KONTAK
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            Kontak
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Hubungi tim teknis CV. DUTA ENGINEERING untuk konsultasi mechanical
            seal, pompa industri, spare part, repair &amp; overhaul.
          </p>
        </div>
      </section>

      {/* ===== WhatsApp big CTA ===== */}
      <section
        className="border-b border-border bg-primary text-primary-foreground"
        aria-label="Chat via WhatsApp"
      >
        <div className="container mx-auto flex flex-col items-start justify-between gap-4 px-4 py-6 md:flex-row md:items-center md:px-6">
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-md border border-[var(--accent-amber)]/50 bg-primary-foreground/10">
              <MessageCircle
                className="size-5 text-amber-accent"
                aria-hidden="true"
              />
            </span>
            <div className="flex flex-col">
              <p className="text-sm font-semibold text-primary-foreground">
                Chat langsung via WhatsApp
              </p>
              <p className="text-xs text-primary-foreground/70">
                Respons cepat pada jam kerja — Senin sampai Jumat.
              </p>
            </div>
          </div>
          <Link
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-industrial w-full bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] hover:bg-[var(--accent-amber)] md:w-auto"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Chat via WhatsApp
          </Link>
        </div>
      </section>

      {/* ===== Contact info + form ===== */}
      <section className="py-16 md:py-24" aria-label="Informasi kontak dan form">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
            {/* ===== Left: contact info cards ===== */}
            <div className="flex flex-col gap-4">
              <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
                Informasi Kontak
              </h2>
              <p className="text-sm text-muted-foreground">
                Hubungi kami melalui salah satu kanal berikut atau kirim pesan
                melalui form di samping.
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Address */}
                <div className="industrial-card flex flex-col gap-3 p-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-md border border-border bg-muted">
                      <MapPin
                        className="size-4 text-amber-accent"
                        aria-hidden="true"
                      />
                    </span>
                    <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-foreground">
                      Alamat
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {addressValue}
                  </p>
                </div>

                {/* Working hours */}
                <div className="industrial-card flex flex-col gap-3 p-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-md border border-border bg-muted">
                      <Clock
                        className="size-4 text-amber-accent"
                        aria-hidden="true"
                      />
                    </span>
                    <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-foreground">
                      Jam Kerja
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {workingHoursValue}
                  </p>
                </div>

                {/* WhatsApp */}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="industrial-card flex flex-col gap-3 p-5 transition-colors hover:border-foreground/20"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-md border border-border bg-muted">
                      <MessageCircle
                        className="size-4 text-amber-accent"
                        aria-hidden="true"
                      />
                    </span>
                    <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-foreground">
                      WhatsApp
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {whatsappNumber}
                  </p>
                </a>

                {/* Email */}
                <a
                  href={`mailto:${emailValue}`}
                  className="industrial-card flex flex-col gap-3 p-5 transition-colors hover:border-foreground/20"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-md border border-border bg-muted">
                      <Mail
                        className="size-4 text-amber-accent"
                        aria-hidden="true"
                      />
                    </span>
                    <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-foreground">
                      Email
                    </h3>
                  </div>
                  <p className="break-all text-sm leading-relaxed text-muted-foreground">
                    {emailValue}
                  </p>
                </a>

                {/* Phone (only if non-empty) */}
                {phoneValue.trim().length > 0 ? (
                  <a
                    href={`tel:${phoneValue}`}
                    className="industrial-card flex flex-col gap-3 p-5 transition-colors hover:border-foreground/20 sm:col-span-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-9 items-center justify-center rounded-md border border-border bg-muted">
                        <Phone
                          className="size-4 text-amber-accent"
                          aria-hidden="true"
                        />
                      </span>
                      <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-foreground">
                        Telepon
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {phoneValue}
                    </p>
                  </a>
                ) : null}
              </div>

              {/* Map (only if mapEmbedUrl exists) */}
              {mapEmbedUrl ? (
                <div className="overflow-hidden rounded-lg border border-border bg-card">
                  <div className="aspect-[16/9] w-full">
                    <iframe
                      src={mapEmbedUrl}
                      title="Lokasi CV. DUTA ENGINEERING"
                      className="size-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  </div>
                </div>
              ) : null}
            </div>

            {/* ===== Right: inquiry form ===== */}
            <div className="industrial-card flex flex-col gap-5 p-6 md:p-8">
              <div className="flex flex-col gap-2">
                <span className="section-eyebrow">
                  <span
                    className="inline-block h-px w-6 bg-[var(--accent-amber)]"
                    aria-hidden="true"
                  />
                  KIRIM INQUIRY
                </span>
                <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
                  Form Kontak
                </h2>
                <p className="text-sm text-muted-foreground">
                  Isi form berikut — pesan akan diteruskan ke WhatsApp kami.
                </p>
              </div>

              <ContactForm whatsappNumber={whatsappNumber} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
