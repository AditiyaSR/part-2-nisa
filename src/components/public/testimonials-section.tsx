"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TestimonialCard } from "@/components/public/testimonial-card";
import { SectionHeading } from "@/components/public/section-heading";
import type { Testimonial } from "@/types";

/**
 * Testimonials section with carousel/slider.
 * Auto-rotates every 5 seconds. Manual prev/next + dots indicator.
 * Only renders when there are testimonials.
 */
export function TestimonialsSection({
  testimonials,
}: {
  testimonials: Testimonial[];
}) {
  const [current, setCurrent] = useState(0);
  const total = testimonials.length;

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % total);
  }, [total]);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Auto-rotate every 5 seconds
  useEffect(() => {
    if (total <= 1) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next, total]);

  if (total === 0) return null;

  return (
    <section
      className="border-t border-border bg-card/30 py-16 md:py-20"
      aria-label="Testimoni klien"
    >
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeading
          eyebrow="TESTIMONI KLIEN"
          title="Dipercaya oleh Industri Sejak 2003"
          description="Apa yang dikatakan klien kami tentang produk dan layanan CV. DUTA ENGINEERING."
        />

        <div className="mt-8 md:mt-10">
          {/* Carousel */}
          <div className="relative mx-auto max-w-2xl">
            {/* Slides — show one at a time */}
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${current * 100}%)` }}
              >
                {testimonials.map((testimonial) => (
                  <div key={testimonial.id} className="w-full shrink-0 px-1">
                    <TestimonialCard testimonial={testimonial} />
                  </div>
                ))}
              </div>
            </div>

            {/* Prev/Next buttons */}
            {total > 1 && (
              <>
                <button
                  onClick={prev}
                  className="absolute left-0 top-1/2 -translate-x-3 -translate-y-1/2 flex size-9 items-center justify-center rounded-full border border-border bg-background shadow-sm transition-colors hover:bg-muted hover:border-[var(--accent-amber)]/40"
                  aria-label="Testimoni sebelumnya"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </button>
                <button
                  onClick={next}
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 flex size-9 items-center justify-center rounded-full border border-border bg-background shadow-sm transition-colors hover:bg-muted hover:border-[var(--accent-amber)]/40"
                  aria-label="Testimoni berikutnya"
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {/* Dots indicator */}
          {total > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrent(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === current
                      ? "w-6 bg-[var(--accent-amber)]"
                      : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                  }`}
                  aria-label={`Testimoni ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
