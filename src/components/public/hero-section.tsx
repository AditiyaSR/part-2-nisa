"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  CircleDot,
  Cog,
  ShieldCheck,
  Sparkles,
  Wrench,
  ChevronDown,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type { HeroSection as HeroSectionData } from "@/types";

interface HeroSectionProps {
  hero: HeroSectionData | null;
  whatsappNumber: string;
}

const trustIndicators = [
  { icon: ShieldCheck, label: "Mechanical Seal Made in Japan" },
  { icon: Wrench, label: "Repair & Overhaul" },
  { icon: Cog, label: "Spare Part Custom" },
  { icon: CalendarClock, label: "Sejak 2003" },
];

/** Floating particle dots for the hero background */
function HeroParticles() {
  // Deterministic particle positions so they don't shift on re-render
  const particles = React.useMemo(() => {
    const count = 18;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.round(((i * 37 + 13) % 100)),
      y: Math.round(((i * 53 + 7) % 100)),
      size: 2 + (i % 3),
      duration: 6 + (i % 5) * 2,
      delay: i * 0.4,
    }));
  }, []);

  return (
    <div className="absolute inset-0 -z-5 overflow-hidden" aria-hidden="true">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-full bg-[var(--accent-amber)]"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
          }}
          animate={{
            y: [0, -30, -60, -30, 0],
            opacity: [0.15, 0.5, 0.3, 0.5, 0.15],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

/** Character-by-character reveal for the headline */
function HeadlineReveal({ text }: { text: string }) {
  // Split into words to preserve spaces
  const words = text.split(" ");

  const container = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.03,
        delayChildren: 0.3,
      },
    },
  };

  const child = {
    hidden: { opacity: 0, y: 20, filter: "blur(4px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.4,
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
  };

  return (
    <motion.h1
      className="text-4xl font-bold leading-[1.1] tracking-tight text-primary-foreground text-shadow-industrial sm:text-5xl md:text-6xl animate-gradient-shift"
      style={{
        background:
          "linear-gradient(135deg, var(--primary-foreground) 0%, var(--accent-amber) 50%, var(--primary-foreground) 100%)",
        backgroundSize: "200% 200%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
        color: "transparent",
      }}
      variants={container}
      initial="hidden"
      animate="visible"
    >
      {words.map((word, wi) => (
        <span key={wi} className="inline-flex">
          {word.split("").map((char, ci) => (
            <motion.span
              key={`${wi}-${ci}`}
              variants={child}
              className="inline-block"
              style={{ whiteSpace: "pre" }}
            >
              {char}
            </motion.span>
          ))}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </motion.h1>
  );
}

/**
 * Premium industrial hero.
 * - Dark navy gradient + engineering grid overlay + hero image background.
 * - Floating particles in the background.
 * - Character-by-character headline reveal with gradient shift.
 * - Parallax on hero image.
 * - 2-col desktop (text left, visual right), 1-col mobile.
 * - Falls back to sensible defaults if `hero` is null.
 */
export function HeroSection({ hero, whatsappNumber }: HeroSectionProps) {
  const badgeText =
    hero?.badgeText || "General Supplier & Contractor · Sejak 2003";
  const headline =
    hero?.headline ||
    "Mechanical Seal, Industrial Pump & Spare Part Mesin Industri";
  const subheadline =
    hero?.subheadline ||
    "CV. DUTA ENGINEERING — supplier, perdagangan, pembuatan, repair, dan maintenance komponen serta mesin industri. Melayani kebutuhan operasional pabrik dengan kualitas dan presisi sejak 2003.";
  const primaryCtaText = hero?.primaryCtaText || "Lihat Katalog Produk";
  const primaryCtaHref = hero?.primaryCtaHref || "/products";
  const secondaryCtaText = hero?.secondaryCtaText || "Hubungi via WhatsApp";
  const secondaryCtaHref =
    hero?.secondaryCtaHref || `https://wa.me/${whatsappNumber}`;

  const isExternalSecondary = secondaryCtaHref.startsWith("http");

  // Parallax effect on hero image
  const sectionRef = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 80]);

  // Detect reduced motion
  const [reducedMotion, setReducedMotion] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-hidden bg-primary text-primary-foreground min-h-[500px] md:min-h-[600px]"
      aria-label="Hero — CV. DUTA ENGINEERING"
    >
      {/* ===== Background layers ===== */}
      <div className="absolute inset-0 -z-20" aria-hidden="true">
        <motion.div style={{ y: reducedMotion ? 0 : imageY }} className="absolute inset-0">
          <Image
            src="/images/hero-mechanical-seal.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-20"
          />
        </motion.div>
      </div>
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-br from-primary via-primary/95 to-primary"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 -z-10 bg-engineering-grid opacity-40"
        aria-hidden="true"
      />
      {/* Amber radial glow at top */}
      <div
        className="absolute inset-0 -z-10 bg-amber-radial opacity-60"
        aria-hidden="true"
      />
      {/* Floating particles */}
      {!reducedMotion && <HeroParticles />}
      {/* Diagonal stripes accent at bottom edge */}
      <div
        className="absolute bottom-0 left-0 right-0 h-1 bg-diagonal-stripes opacity-50"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:gap-12 md:py-24 lg:px-8 lg:py-28">
        {/* ===== Left content ===== */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex flex-col gap-6"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1.5 text-xs font-medium text-primary-foreground/90 backdrop-blur"
          >
            <span
              className="size-1.5 rounded-full bg-[var(--accent-amber)] animate-pulse"
              aria-hidden="true"
            />
            {badgeText}
          </motion.div>

          {/* Headline — character reveal */}
          {reducedMotion ? (
            <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-primary-foreground text-shadow-industrial sm:text-5xl md:text-6xl">
              {headline}
            </h1>
          ) : (
            <HeadlineReveal text={headline} />
          )}

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="max-w-prose text-base text-primary-foreground/80 sm:text-lg"
          >
            {subheadline}
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 1.0 }}
            className="flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Link
              href={primaryCtaHref}
              className="btn-industrial w-full bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] hover:bg-[var(--accent-amber)] sm:w-auto"
            >
              {primaryCtaText}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href={secondaryCtaHref}
              target={isExternalSecondary ? "_blank" : undefined}
              rel={isExternalSecondary ? "noopener noreferrer" : undefined}
              className="btn-outline-industrial w-full border-primary-foreground/30 text-primary-foreground hover:border-primary-foreground/60 hover:bg-primary-foreground/10 sm:w-auto"
            >
              {secondaryCtaText}
            </Link>
          </motion.div>

          {/* Trust indicators */}
          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 1.2 }}
            className="mt-2 grid grid-cols-2 gap-3 border-t border-primary-foreground/15 pt-6 sm:grid-cols-4"
          >
            {trustIndicators.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-start gap-2">
                <Icon
                  className="mt-0.5 size-4 shrink-0 text-amber-accent"
                  aria-hidden="true"
                />
                <span className="text-xs leading-snug text-primary-foreground/80">
                  {label}
                </span>
              </li>
            ))}
          </motion.ul>
        </motion.div>

        {/* ===== Right visual ===== */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
          className="relative"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-primary-foreground/20 shadow-2xl">
            <motion.div
              style={{ y: reducedMotion ? 0 : imageY }}
              className="absolute inset-0"
            >
              <Image
                src="/images/hero-mechanical-seal.png"
                alt="Mechanical seal presisi tinggi untuk pompa industri"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </motion.div>
            <div
              className="absolute inset-0 bg-gradient-to-t from-primary/40 to-transparent"
              aria-hidden="true"
            />
          </div>

          {/* Floating spec card (bottom-left) — glassmorphism */}
          <div className="absolute -bottom-5 -left-3 w-56 rounded-lg glass-strong p-4 shadow-xl animate-float sm:-left-6">
            <div className="relative flex items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[var(--accent-amber)]/15">
                <Sparkles
                  className="size-4 text-amber-accent"
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground">
                  Precision Engineering
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  Mechanical Seal Made in Japan
                </p>
              </div>
            </div>
          </div>

          {/* Top-right est. badge — glassmorphism */}
          <div className="absolute -right-3 -top-3 hidden items-center gap-1.5 rounded-full glass px-3 py-1.5 text-xs font-medium text-primary-foreground sm:flex">
            <CircleDot
              className="size-3.5 text-amber-accent"
              aria-hidden="true"
            />
            Est. {siteConfig.establishedYear}
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator (bottom center) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.8 }}
        className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-primary-foreground/50 md:flex"
        aria-hidden="true"
      >
        <span className="text-[10px] font-medium uppercase tracking-[0.2em]">
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
        >
          <ChevronDown className="size-4" />
        </motion.div>
      </motion.div>
    </section>
  );
}
