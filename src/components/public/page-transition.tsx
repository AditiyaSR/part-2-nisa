"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";

interface PageTransitionProps {
  children: React.ReactNode;
  /** Unique key for AnimatePresence (e.g. pathname). */
  keyProp?: string;
  /** Additional class names. */
  className?: string;
}

/**
 * PageTransition — wraps page content with a subtle fade-up entrance
 * animation using Framer Motion AnimatePresence + motion.div.
 *
 * - Opacity: 0 → 1
 * - Y offset: 10 → 0
 * - Duration: 0.3s
 * - Respects `prefers-reduced-motion` by detecting the media query and
 *   disabling transforms when the user prefers reduced motion.
 *
 * Usage:
 * ```tsx
 * <PageTransition keyProp={pathname}>
 *   {children}
 * </PageTransition>
 * ```
 */
export function PageTransition({
  children,
  keyProp,
  className,
}: PageTransitionProps) {
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={keyProp}
        className={className}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }}
        transition={{
          duration: 0.3,
          ease: [0.25, 0.1, 0.25, 1],
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
