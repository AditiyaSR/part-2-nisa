import * as React from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
}

/**
 * Reusable section heading: amber-dashed eyebrow + bold title + muted description.
 * Server component (no client interactivity).
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: SectionHeadingProps) {
  const isCenter = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        isCenter ? "items-center text-center" : "items-start text-left",
        className,
      )}
    >
      {eyebrow ? (
        <span className="section-eyebrow">
          <span
            className="inline-block h-px w-6 bg-[var(--accent-amber)]"
            aria-hidden="true"
          />
          {eyebrow}
        </span>
      ) : null}

      <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl">
        {title}
      </h2>

      {description ? (
        <p
          className={cn(
            "max-w-2xl text-sm text-muted-foreground sm:text-base",
            isCenter ? "mx-auto" : "",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
