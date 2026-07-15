"use client";

import * as React from "react";
import { ArrowUp } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * BackToTop
 *
 * Fixed bottom-right circular button that appears once the user has scrolled
 * more than 400px down. Smooth-scrolls to top on click.
 *
 * Behaviour:
 *  - Passive scroll listener (throttled via requestAnimationFrame).
 *  - Cleanup on unmount.
 *  - Animated in/out via CSS opacity + translate transition (no framer-motion
 *    dependency required).
 *  - Amber accent border + backdrop blur + subtle shadow.
 *  - Hover: scale-105 + amber glow.
 *  - Accessible: aria-label + keyboard focusable.
 */
export function BackToTop() {
  const [visible, setVisible] = React.useState(false);
  const tickingRef = React.useRef(false);

  React.useEffect(() => {
    const handleScroll = () => {
      if (tickingRef.current) return;
      tickingRef.current = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY || document.documentElement.scrollTop;
        setVisible(y > 400);
        tickingRef.current = false;
      });
    };

    // Initial check (in case page loads already scrolled).
    handleScroll();

    // Passive listener — does not block scroll.
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleClick = React.useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Kembali ke atas"
      tabIndex={visible ? 0 : -1}
      className={cn(
        "fixed bottom-6 right-6 z-40 flex size-10 items-center justify-center rounded-full border border-[var(--accent-amber)]/60 bg-background/90 text-amber-accent shadow-md backdrop-blur transition-all duration-300",
        "hover:scale-105 hover:border-[var(--accent-amber)] hover:bg-background hover:text-amber-accent",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-amber)] focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "hover:shadow-[0_0_24px_-4px_color-mix(in_oklch,var(--accent-amber)_60%,transparent)]",
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <ArrowUp className="size-5" aria-hidden="true" />
    </button>
  );
}
