"use client";

import * as React from "react";
import { motion, useInView, type Variant } from "framer-motion";

type AnimationType =
  | "fade-up"
  | "fade-in"
  | "scale-in"
  | "slide-left"
  | "slide-right";

interface ScrollRevealProps {
  children: React.ReactNode;
  /** Animation type. @default "fade-up" */
  animation?: AnimationType;
  /** Stagger delay between children (seconds). Set 0 to disable stagger. @default 0 */
  stagger?: number;
  /** Base delay before animation starts (seconds). @default 0 */
  delay?: number;
  /** Animation duration (seconds). @default 0.6 */
  duration?: number;
  /** IntersectionObserver threshold. @default 0.15 */
  threshold?: number;
  /** Whether to animate only once. @default true */
  once?: boolean;
  /** Additional class names on the wrapper. */
  className?: string;
}

const variantMap: Record<AnimationType, { hidden: Variant; visible: Variant }> = {
  "fade-up": {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0 },
  },
  "fade-in": {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  },
  "scale-in": {
    hidden: { opacity: 0, scale: 0.92 },
    visible: { opacity: 1, scale: 1 },
  },
  "slide-left": {
    hidden: { opacity: 0, x: 40 },
    visible: { opacity: 1, x: 0 },
  },
  "slide-right": {
    hidden: { opacity: 0, x: -40 },
    visible: { opacity: 1, x: 0 },
  },
};

/**
 * ScrollReveal — animates children when they scroll into view.
 *
 * - Wraps children in a Framer Motion container that triggers on IntersectionObserver.
 * - Supports configurable animation types, stagger delay, and timing.
 * - Respects `prefers-reduced-motion` by disabling all transforms.
 *
 * Usage:
 * ```tsx
 * <ScrollReveal animation="fade-up" stagger={0.1}>
 *   <Card>1</Card>
 *   <Card>2</Card>
 * </ScrollReveal>
 * ```
 */
export function ScrollReveal({
  children,
  animation = "fade-up",
  stagger = 0,
  delay = 0,
  duration = 0.6,
  threshold = 0.15,
  once = true,
  className,
}: ScrollRevealProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, amount: threshold });

  const variants = variantMap[animation];

  // Build the container variants — stagger children if stagger > 0
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger > 0 ? stagger : 0,
        delayChildren: delay,
      },
    },
  };

  const childVariants = {
    hidden: variants.hidden,
    visible: {
      ...variants.visible,
      transition: {
        duration,
        ease: [0.25, 0.1, 0.25, 1], // custom easeOutQuart-ish
        delay: stagger > 0 ? 0 : delay,
      },
    },
  };

  // Detect reduced motion preference
  const [reducedMotion, setReducedMotion] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // If reduced motion, just render children without animation
  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  // If stagger is enabled, wrap each child in a motion element
  const childArray = React.Children.toArray(children);

  return (
    <motion.div
      ref={ref}
      className={className}
      variants={containerVariants}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
    >
      {stagger > 0
        ? childArray.map((child, idx) => (
            <motion.div key={idx} variants={childVariants}>
              {child}
            </motion.div>
          ))
        : childArray.map((child, idx) => (
            <motion.div key={idx} variants={childVariants}>
              {child}
            </motion.div>
          ))}
    </motion.div>
  );
}
