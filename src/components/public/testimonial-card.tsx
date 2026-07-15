import { Quote, Star } from "lucide-react";
import type { Testimonial } from "@/types";

/**
 * Premium industrial testimonial card with amber accent.
 * Used in the TestimonialsSection carousel.
 */
export function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <div className="relative flex h-full flex-col gap-4 rounded-lg border border-border bg-card p-6 shadow-sm transition-colors hover:border-[var(--accent-amber)]/30">
      {/* Quote icon */}
      <div className="flex items-start justify-between">
        <div className="flex size-10 items-center justify-center rounded-md border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/10">
          <Quote
            className="size-5 text-[var(--accent-amber)]"
            aria-hidden="true"
            strokeWidth={1.75}
          />
        </div>
        {/* Star rating */}
        <div className="flex gap-0.5" aria-label={`Rating ${testimonial.rating} dari 5`}>
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              className={`size-3.5 ${
                i < testimonial.rating
                  ? "fill-[var(--accent-amber)] text-[var(--accent-amber)]"
                  : "fill-muted text-muted"
              }`}
              aria-hidden="true"
              strokeWidth={1.5}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <blockquote className="flex-1 text-sm leading-relaxed text-muted-foreground">
        &ldquo;{testimonial.content}&rdquo;
      </blockquote>

      {/* Author */}
      <div className="flex flex-col gap-0.5 border-t border-border pt-4">
        <p className="text-sm font-semibold text-foreground">
          {testimonial.name}
        </p>
        {(testimonial.position || testimonial.company) && (
          <p className="text-xs text-muted-foreground">
            {[testimonial.position, testimonial.company]
              .filter(Boolean)
              .join(" — ")}
          </p>
        )}
      </div>
    </div>
  );
}
