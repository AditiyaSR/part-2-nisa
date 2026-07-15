"use client";

import * as React from "react";
import type { ProcessStep } from "@/types";

interface ServiceDetailProcessStepsProps {
  steps: ProcessStep[];
}

/**
 * ServiceDetailProcessSteps — client component for the service detail page
 * process steps timeline. Extracted into a client component to support
 * hover effects (border glow, slight lift) and pulse animations on the
 * numbered circles.
 */
export function ServiceDetailProcessSteps({ steps }: ServiceDetailProcessStepsProps) {
  return (
    <ol className="relative flex flex-col gap-6 pl-2">
      {/* Vertical connector line */}
      <span
        className="absolute left-[1.4rem] top-3 bottom-3 w-px bg-gradient-to-b from-[var(--accent-amber)]/50 via-border to-transparent"
        aria-hidden="true"
      />

      {steps.map((step, idx) => (
        <li
          key={`${step.title}-${idx}`}
          className="group/step relative flex gap-4 sm:gap-5"
        >
          {/* Numbered circle — with subtle pulse animation */}
          <span
            className="relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-[var(--accent-amber)] bg-background text-sm font-bold tabular-nums text-amber-accent shadow-sm animate-pulse-glow transition-transform duration-300 group-hover/step:scale-110"
            aria-hidden="true"
          >
            {String(idx + 1).padStart(2, "0")}
          </span>

          {/* Content card — with hover border glow and lift */}
          <div className="flex flex-1 flex-col gap-1.5 rounded-lg border border-border bg-card p-4 transition-all duration-300 group-hover/step:-translate-y-0.5 group-hover/step:border-[var(--accent-amber)]/40 group-hover/step:shadow-md sm:p-5">
            {/* Subtle amber glow on hover */}
            <span
              className="pointer-events-none absolute inset-0 rounded-lg opacity-0 transition-opacity duration-300 group-hover/step:opacity-100"
              aria-hidden="true"
              style={{
                boxShadow:
                  "0 0 0 1px color-mix(in oklch, var(--accent-amber) 25%, transparent), 0 8px 24px -8px color-mix(in oklch, var(--accent-amber) 20%, transparent)",
              }}
            />
            <div className="relative flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Langkah {idx + 1}
              </span>
            </div>
            <h3 className="relative text-base font-semibold text-foreground sm:text-lg">
              {step.title}
            </h3>
            {step.description ? (
              <p className="relative text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
