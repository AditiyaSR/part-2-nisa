import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface CtaBandProps {
  className?: string;
}

/**
 * Full-width CTA band with the workshop background image, dark navy overlay,
 * centered eyebrow + headline + subtext + 2 CTAs. Server component.
 */
export function CtaBand({ className }: CtaBandProps) {
  const whatsappUrl = `https://wa.me/${siteConfig.whatsappNumber}`;

  return (
    <section className={cn("relative isolate overflow-hidden", className)}>
      {/* Background image */}
      <div className="absolute inset-0 -z-20" aria-hidden="true">
        <Image
          src="/images/cta-bg.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
        />
      </div>

      {/* Dark navy overlay */}
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-br from-primary via-primary/90 to-primary"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 -z-10 bg-engineering-grid opacity-30"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-20 md:py-24 lg:px-8">
        <span className="section-eyebrow justify-center text-amber-accent">
          <span
            className="inline-block h-px w-6 bg-[var(--accent-amber)]"
            aria-hidden="true"
          />
          SIAP MEMULAI INQUIRY?
        </span>

        <h2 className="mt-4 text-2xl font-bold leading-tight tracking-tight text-primary-foreground text-shadow-industrial sm:text-3xl md:text-4xl">
          Konsultasikan kebutuhan mechanical seal, pump, atau spare part mesin
          industri Anda
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-sm text-primary-foreground/80 sm:text-base">
          Tim teknis CV. DUTA ENGINEERING siap membantu menentukan spesifikasi,
          equivalent, dan solusi repair yang sesuai dengan kebutuhan operasional
          pabrik Anda.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/products"
            className="btn-industrial w-full bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] hover:bg-[var(--accent-amber)] sm:w-auto"
          >
            Lihat Katalog
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>

          <Link
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline-industrial w-full border-primary-foreground/30 text-primary-foreground hover:border-primary-foreground/60 hover:bg-primary-foreground/10 sm:w-auto"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Hubungi via WhatsApp
          </Link>
        </div>
      </div>
    </section>
  );
}
