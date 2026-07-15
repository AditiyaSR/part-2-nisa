import * as React from "react";
import Link from "next/link";
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Timer,
  Wrench,
} from "lucide-react";
import { db } from "@/lib/db";
import { siteConfig } from "@/config/site";
import type { CompanyProfile, SiteSettings } from "@/types";
import { ContactFormEnhanced } from "@/components/public/contact-form-enhanced";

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
            <span className="relative flex size-11 shrink-0 items-center justify-center rounded-md border border-[var(--accent-amber)]/50 bg-primary-foreground/10">
              <MessageCircle
                className="size-5 text-amber-accent"
                aria-hidden="true"
              />
              {/* Animated pulse ring around WhatsApp icon */}
              <span
                className="absolute inset-0 animate-ping rounded-md border border-[var(--accent-amber)]/40 opacity-40"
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

      {/* ===== Decorative industrial divider ===== */}
      <div
        className="border-top-amber"
        aria-hidden="true"
      />

      {/* ===== Mengapa memilih kami? — Trust points ===== */}
      <section
        className="bg-card/30 py-10 md:py-14"
        aria-label="Mengapa memilih kami"
      >
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="mb-6 text-center text-lg font-semibold text-foreground sm:text-xl">
            Mengapa memilih kami?
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {/* Trust point 1 */}
            <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent-amber)]/40 hover:shadow-md">
              <span className="flex size-12 items-center justify-center rounded-full border border-[var(--accent-amber)]/40 bg-[var(--accent-amber)]/10">
                <ShieldCheck
                  className="size-5 text-amber-accent"
                  aria-hidden="true"
                />
              </span>
              <h3 className="text-sm font-semibold text-foreground">
                Berpengalaman Sejak 2003
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Lebih dari 20 tahun melayani kebutuhan engineering industri di
                Indonesia dengan kualitas terpercaya.
              </p>
            </div>

            {/* Trust point 2 */}
            <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent-amber)]/40 hover:shadow-md">
              <span className="flex size-12 items-center justify-center rounded-full border border-[var(--accent-amber)]/40 bg-[var(--accent-amber)]/10">
                <Wrench
                  className="size-5 text-amber-accent"
                  aria-hidden="true"
                />
              </span>
              <h3 className="text-sm font-semibold text-foreground">
                Teknisi Ahli &amp; Terlatih
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Tim teknisi berpengalaman dalam repair, overhaul, dan
                pembuatan komponen mesin industri.
              </p>
            </div>

            {/* Trust point 3 */}
            <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent-amber)]/40 hover:shadow-md">
              <span className="flex size-12 items-center justify-center rounded-full border border-[var(--accent-amber)]/40 bg-[var(--accent-amber)]/10">
                <Timer
                  className="size-5 text-amber-accent"
                  aria-hidden="true"
                />
              </span>
              <h3 className="text-sm font-semibold text-foreground">
                Respons Cepat &amp; Tepat Waktu
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Pengerjaan tepat waktu dengan standar kualitas ketat — downtime
                minimal untuk operasional Anda.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Decorative industrial divider ===== */}
      <div
        className="border-top-amber"
        aria-hidden="true"
      />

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
                {/* Address — amber left border accent */}
                <div className="flex flex-col gap-3 rounded-lg border border-border border-l-[3px] border-l-[var(--accent-amber)] bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md">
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

                {/* Working hours — amber left border accent */}
                <div className="flex flex-col gap-3 rounded-lg border border-border border-l-[3px] border-l-[var(--accent-amber)] bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md">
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

                {/* WhatsApp — amber left border + animated pulse icon */}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col gap-3 rounded-lg border border-border border-l-[3px] border-l-[var(--accent-amber)] bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="relative flex size-9 items-center justify-center rounded-md border border-border bg-muted">
                      <MessageCircle
                        className="size-4 text-amber-accent"
                        aria-hidden="true"
                      />
                      {/* Pulse animation on WhatsApp icon */}
                      <span
                        className="absolute inset-0 animate-ping rounded-md border border-[var(--accent-amber)]/30 opacity-50"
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

                {/* Email — amber left border accent */}
                <a
                  href={`mailto:${emailValue}`}
                  className="flex flex-col gap-3 rounded-lg border border-border border-l-[3px] border-l-[var(--accent-amber)] bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md"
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
                    className="flex flex-col gap-3 rounded-lg border border-border border-l-[3px] border-l-[var(--accent-amber)] bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md sm:col-span-2"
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

              {/* Map (only if mapEmbedUrl exists) — styled container */}
              {mapEmbedUrl ? (
                <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
                  <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-4 py-2.5">
                    <MapPin
                      className="size-4 text-amber-accent"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold uppercase tracking-[0.15em] text-foreground">
                      Lokasi Workshop
                    </span>
                  </div>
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
            <div className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6 shadow-sm md:p-8">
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
                  Isi form berikut — pesan akan diteruskan melalui WhatsApp atau email kami.
                </p>
              </div>

              <ContactFormEnhanced whatsappNumber={whatsappNumber} companyEmail={emailValue} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
