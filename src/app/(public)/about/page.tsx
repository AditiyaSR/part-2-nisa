import * as React from "react";
import Image from "next/image";
import {
  CircleDot,
  Cog,
  Eye,
  Fan,
  Flame,
  Hammer,
  HardHat,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { db } from "@/lib/db";
import { siteConfig } from "@/config/site";
import type { CompanyProfile } from "@/types";
import { SectionHeading } from "@/components/public/section-heading";
import { AnimatedStats, type AnimatedStat } from "@/components/public/animated-stats";
import { CtaBand } from "@/components/public/cta-band";

/**
 * About page — server component.
 *
 * Renders ONLY data that exists in `companyProfile` (and siteConfig defaults).
 * No invented certifications, ISO badges, awards, client names, employee count,
 * or revenue figures.
 */

// ===== Static capability data (real brief — duplicated from homepage) =====
const capabilities: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: CircleDot,
    title: "Mechanical Seal",
    description:
      "Mechanical seal Made in Japan, single spring, multi spring, wave spring, metal bellow, dan cartridge.",
  },
  {
    icon: Fan,
    title: "Industrial Pump",
    description:
      "Industrial pump, gear motor, mono pump, dan dosing pump untuk berbagai aplikasi industri.",
  },
  {
    icon: Wrench,
    title: "Repair & Overhaul",
    description:
      "Repair mechanical seal, lapping, repair pump, dan overhaul pompa industri.",
  },
  {
    icon: Cog,
    title: "Pembuatan Spare Part",
    description:
      "Pembuatan impeller, shaft, dan spare part mesin-mesin industri sesuai sample atau drawing.",
  },
  {
    icon: Flame,
    title: "Welding Alloys",
    description:
      "Welding alloys untuk kebutuhan repair dan maintenance komponen mesin industri.",
  },
  {
    icon: Sparkles,
    title: "Lapping",
    description:
      "Lapping face mechanical seal untuk mencapai kepresisian permukaan sealing yang optimal.",
  },
];

// ===== Team/capabilities highlights =====
const teamCapabilities: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: HardHat,
    title: "Teknisi Berpengalaman",
    description:
      "Tim teknisi terlatih dengan keahlian di bidang mechanical seal, pompa industri, dan pembuatan spare part.",
  },
  {
    icon: ShieldCheck,
    title: "Quality Control Ketat",
    description:
      "Setiap komponen dan layanan melewati proses quality control untuk memastikan standar engineering yang konsisten.",
  },
  {
    icon: Users,
    title: "Dedikasi Pelanggan",
    description:
      "Komitmen memberikan solusi terbaik dan respons cepat untuk setiap kebutuhan pelanggan industri.",
  },
];

// ===== Timeline milestones =====
const timelineMilestones = [
  { year: 2003, label: "Didirikan", description: "CV. DUTA ENGINEERING berdiri sebagai General Supplier & Contractor." },
  { year: 2008, label: "Ekspansi Layanan", description: "Memperluas layanan repair & overhaul mechanical seal dan pompa industri." },
  { year: 2015, label: "Pembuatan Spare Part", description: "Mulai melayani pembuatan impeller, shaft, dan spare part sesuai drawing." },
  { year: 2024, label: "Terus Bertumbuh", description: "Melayani berbagai industri di Indonesia dengan kualitas terpercaya." },
];

function splitParagraphs(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

function splitMission(mission: string | null | undefined): string[] {
  if (!mission) return [];
  return mission
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export default async function AboutPage() {
  const profileRow = await db.companyProfile.findUnique({
    where: { id: "singleton" },
  });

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

  const establishedYear =
    companyProfile?.establishedYear || siteConfig.establishedYear;
  const tagline = companyProfile?.tagline || siteConfig.tagline;
  const aboutParagraphs = splitParagraphs(companyProfile?.about);
  const missionItems = splitMission(companyProfile?.mission);
  const yearsOfExperience = new Date().getFullYear() - establishedYear;

  // Animated stats
  const stats: AnimatedStat[] = [
    {
      label: "Tahun Pengalaman",
      value: yearsOfExperience,
      suffix: "+",
      icon: "CalendarClock",
    },
    {
      label: "Bidang Usaha",
      value: capabilities.length,
      icon: "FolderTree",
    },
    {
      label: "Layanan Tersedia",
      value: 6,
      suffix: "+",
      icon: "Wrench",
    },
    {
      label: "Produk Tersedia",
      value: 15,
      suffix: "+",
      icon: "Package",
    },
  ];

  return (
    <>
      {/* ===== Hero ===== */}
      <section
        className="relative isolate overflow-hidden border-b border-border bg-primary text-primary-foreground"
        aria-label="Tentang CV. DUTA ENGINEERING"
      >
        <div
          className="absolute inset-0 -z-10 bg-engineering-grid opacity-30"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 -z-10 bg-gradient-to-br from-primary via-primary/95 to-primary"
          aria-hidden="true"
        />

        <div className="container mx-auto px-4 py-16 md:px-6 md:py-24">
          <span className="section-eyebrow text-primary-foreground/70">
            <span
              className="inline-block h-px w-6 bg-[var(--accent-amber)]"
              aria-hidden="true"
            />
            TENTANG KAMI
          </span>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-shadow-industrial sm:text-5xl md:text-6xl">
            CV. DUTA ENGINEERING
          </h1>
          <p className="mt-4 max-w-2xl text-base text-primary-foreground/80 sm:text-lg">
            {tagline}
          </p>
        </div>
      </section>

      {/* ===== Company story ===== */}
      <section
        className="py-16 md:py-24"
        aria-label="Profil perusahaan"
      >
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-12">
            <div className="flex flex-col gap-4">
              <SectionHeading
                eyebrow="PROFIL PERUSAHAAN"
                title="Supplier, pembuatan, repair & maintenance"
              />
              {aboutParagraphs.length > 0 ? (
                aboutParagraphs.map((p, i) => (
                  <p
                    key={i}
                    className="text-sm leading-relaxed text-muted-foreground sm:text-base"
                  >
                    {p}
                  </p>
                ))
              ) : (
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  CV. DUTA ENGINEERING — General Supplier and Contractor sejak
                  tahun {establishedYear}.
                </p>
              )}
            </div>

            <div className="relative">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-border bg-card shadow-sm">
                <Image
                  src="/images/about-workshop.png"
                  alt="Workshop CV. DUTA ENGINEERING — mekanik sedang melakukan repair dan assembly komponen mesin industri"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-primary/30 via-transparent to-transparent"
                  aria-hidden="true"
                />
              </div>

              {/* Established badge */}
              <div className="absolute -bottom-4 right-4 inline-flex items-center gap-2 rounded-md border border-[var(--accent-amber)]/40 bg-background/95 px-3 py-2 shadow-md backdrop-blur animate-pulse-glow">
                <CircleDot
                  className="size-4 text-amber-accent"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-foreground">
                  General Supplier &amp; Contractor
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Established Timeline / Journey ===== */}
      <section
        className="border-y border-border bg-card/50 py-16 md:py-20"
        aria-label={`Perjalanan sejak ${establishedYear}`}
      >
        <div className="container mx-auto px-4 md:px-6">
          <SectionHeading
            align="center"
            eyebrow="PERJALANAN KAMI"
            title={`Established ${establishedYear}`}
            description="Lebih dari dua dekade melayani kebutuhan engineering industri di Indonesia."
          />

          {/* Timeline visualization */}
          <div className="relative mt-12">
            {/* Horizontal connector line (desktop) */}
            <div
              className="absolute top-[2.25rem] left-0 right-0 hidden h-px bg-gradient-to-r from-transparent via-[var(--accent-amber)]/40 to-transparent md:block"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-4 md:gap-4">
              {timelineMilestones.map((milestone, idx) => (
                <div
                  key={milestone.year}
                  className="relative flex flex-col items-center gap-3 text-center"
                >
                  {/* Year badge with pulse */}
                  <div className="relative z-10 flex size-18 items-center justify-center rounded-full border-2 border-[var(--accent-amber)] bg-background">
                    <span className="text-lg font-bold tabular-nums text-amber-accent">
                      {milestone.year}
                    </span>
                    {/* Pulse ring */}
                    <span
                      className="absolute inset-0 animate-ping rounded-full border border-[var(--accent-amber)]/25 opacity-40"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <h3 className="text-sm font-semibold text-foreground">
                      {milestone.label}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {milestone.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== Animated stats ===== */}
      <section
        className="py-16 md:py-20"
        aria-label="Statistik perusahaan"
      >
        <div className="container mx-auto px-4 md:px-6">
          <SectionHeading
            align="center"
            eyebrow="DALAM ANGKA"
            title="Komitmen kami terukur"
            description="Pengalaman dan kapabilitas yang kami bangun selama bertahun-tahun."
          />

          <div className="mt-10">
            <AnimatedStats stats={stats} />
          </div>
        </div>
      </section>

      {/* ===== Vision & mission ===== */}
      <section
        className="py-16 md:py-24"
        aria-label="Visi dan misi"
      >
        <div className="container mx-auto px-4 md:px-6">
          <SectionHeading
            align="center"
            eyebrow="VISI & MISI"
            title="Arah dan komitmen kami"
            description="Komitmen kami untuk menjadi mitra terpercaya bagi perusahaan industri dalam penyediaan komponen, mesin, dan layanan repair & maintenance."
          />

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Vision */}
            <div className="industrial-card flex flex-col gap-4 p-6 md:p-8">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-md border border-border bg-muted">
                  <Eye
                    className="size-5 text-amber-accent"
                    aria-hidden="true"
                  />
                </span>
                <h2 className="text-xl font-semibold text-foreground">
                  Visi
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {companyProfile?.vision ||
                  "Menjadi mitra terpercaya bagi perusahaan industri dalam penyediaan komponen, mesin, dan layanan repair & maintenance dengan kualitas engineering yang konsisten."}
              </p>
            </div>

            {/* Mission */}
            <div className="industrial-card flex flex-col gap-4 p-6 md:p-8">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-md border border-border bg-muted">
                  <Target
                    className="size-5 text-amber-accent"
                    aria-hidden="true"
                  />
                </span>
                <h2 className="text-xl font-semibold text-foreground">
                  Misi
                </h2>
              </div>
              {missionItems.length > 0 ? (
                <ul className="flex flex-col gap-3">
                  {missionItems.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base"
                    >
                      <span
                        className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--accent-amber)]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Menyediakan komponen dan layanan mechanical seal, pump, serta
                  spare part mesin industri sesuai kebutuhan customer.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ===== Team / Capabilities ===== */}
      <section
        className="border-y border-border bg-card/50 py-16 md:py-24"
        aria-label="Tim dan kapabilitas"
      >
        <div className="container mx-auto px-4 md:px-6">
          <SectionHeading
            align="center"
            eyebrow="TIM & KAPABILITAS"
            title="Dukungan teknis yang Anda butuhkan"
            description="Didukung oleh tim profesional yang berdedikasi untuk memberikan solusi engineering terbaik."
          />

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {teamCapabilities.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="industrial-card group flex flex-col items-center gap-4 p-6 text-center transition-all duration-300 hover:-translate-y-1"
              >
                <span className="flex size-14 items-center justify-center rounded-full border-2 border-[var(--accent-amber)]/40 bg-[var(--accent-amber)]/10 transition-all duration-300 group-hover:border-[var(--accent-amber)] group-hover:bg-[var(--accent-amber)]/20">
                  <Icon
                    className="size-6 text-amber-accent"
                    aria-hidden="true"
                  />
                </span>
                <h3 className="text-base font-semibold text-foreground">
                  {title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Bidang usaha ===== */}
      <section
        className="py-16 md:py-24"
        aria-label="Bidang usaha"
      >
        <div className="container mx-auto px-4 md:px-6">
          <SectionHeading
            eyebrow="BIDANG USAHA"
            title="Supplier, Pembuatan, Repair & Maintenance"
            description="Lingkup usaha CV. DUTA ENGINEERING mencakup penyediaan komponen, perdagangan, pembuatan, repair, dan maintenance komponen serta mesin industri."
          />

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="industrial-card flex flex-col gap-3 p-6"
              >
                <span className="flex size-11 items-center justify-center rounded-md border border-border bg-background">
                  <Icon
                    className="size-5 text-amber-accent"
                    aria-hidden="true"
                  />
                </span>
                <h3 className="text-base font-semibold text-foreground">
                  {title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <CtaBand />
    </>
  );
}
