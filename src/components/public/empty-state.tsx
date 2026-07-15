"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, PackageOpen, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  /** Optional "Kembali" (back) button — renders a secondary link. */
  backHref?: string;
  backLabel?: string;
  className?: string;
}

/**
 * Enhanced empty state — circular icon container with amber ring animation,
 * gradient background, optional "Kembali" back button, and CTA.
 * Client component for pulse animation support.
 */
export function EmptyState({
  icon: Icon = PackageOpen,
  title,
  description,
  actionLabel,
  actionHref,
  backHref,
  backLabel = "Kembali",
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center gap-5 overflow-hidden px-6 py-20 text-center",
        className,
      )}
    >
      {/* Gradient background decoration */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[var(--accent-amber)]/5 via-transparent to-primary/5"
        aria-hidden="true"
      />

      {/* Amber ring animation around icon */}
      <div className="relative">
        <div
          className="absolute -inset-2 animate-ping rounded-full border border-[var(--accent-amber)]/30 opacity-40"
          aria-hidden="true"
        />
        <div
          className="absolute -inset-1 rounded-full border border-[var(--accent-amber)]/20"
          aria-hidden="true"
        />
        <div className="relative flex size-18 items-center justify-center rounded-full border-2 border-[var(--accent-amber)]/40 bg-gradient-to-br from-muted to-muted/50">
          <Icon
            className="size-8 text-amber-accent"
            aria-hidden="true"
            strokeWidth={1.5}
          />
        </div>
      </div>

      <div className="relative space-y-2">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        {description ? (
          <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>

      <div className="relative flex flex-col items-center gap-3 sm:flex-row">
        {backHref ? (
          <Link
            href={backHref}
            className="btn-outline-industrial text-sm"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {backLabel}
          </Link>
        ) : null}

        {actionLabel && actionHref ? (
          <Link
            href={actionHref}
            className="btn-industrial text-sm"
          >
            {actionLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
