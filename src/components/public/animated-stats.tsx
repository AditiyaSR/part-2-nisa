"use client";

import * as React from "react";
import {
  CalendarClock,
  FolderTree,
  Package,
  Wrench,
  type LucideIcon,
} from "lucide-react";

/**
 * Icon keys are passed from server components as plain strings (Lucide icons
 * themselves are functions and cannot cross the server→client boundary).
 * The client component resolves the key to the actual icon component.
 */
const ICON_MAP: Record<string, LucideIcon> = {
  CalendarClock,
  FolderTree,
  Package,
  Wrench,
};

export type AnimatedStatIconKey = keyof typeof ICON_MAP;

export interface AnimatedStat {
  label: string;
  value: number;
  suffix?: string;
  /** String key into ICON_MAP — keeps this prop serializable across the RSC boundary. */
  icon?: AnimatedStatIconKey;
}

interface AnimatedStatsProps {
  stats: AnimatedStat[];
}

/**
 * AnimatedStats
 *
 * Renders a responsive grid of stat cards. Each card counts up from 0 to its
 * target value when the section first scrolls into view (IntersectionObserver,
 * triggers once). Animation runs over ~2s using easeOutExpo easing inside a
 * requestAnimationFrame loop.
 *
 * Visual: bordered industrial card, large tabular-nums number, muted label,
 * amber icon chip in a circle. Pulsing amber border glow on each card.
 * Enhanced with more dramatic count-up, subtle pulse, and better visual design.
 *
 * Layout: 2-col on Mobile, 4-col on desktop.
 */
export function AnimatedStats({ stats }: AnimatedStatsProps) {
  const sectionRef = React.useRef<HTMLDivElement>(null);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -10% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={sectionRef}
      className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4"
    >
      {stats.map((stat, idx) => (
        <StatCard
          key={`${stat.label}-${idx}`}
          stat={stat}
          animate={visible}
          delay={idx * 150}
        />
      ))}
    </div>
  );
}

interface StatCardProps {
  stat: AnimatedStat;
  animate: boolean;
  /** Stagger delay in ms */
  delay?: number;
}

function StatCard({ stat, animate, delay = 0 }: StatCardProps) {
  const Icon = stat.icon ? ICON_MAP[stat.icon] : undefined;
  const display = useCountUp(animate ? stat.value : 0, stat.value, 2000, delay);
  const [showBorder, setShowBorder] = React.useState(false);

  React.useEffect(() => {
    if (animate) {
      const timer = setTimeout(() => setShowBorder(true), delay);
      return () => clearTimeout(timer);
    }
  }, [animate, delay]);

  return (
    <article
      className={`industrial-card group relative flex flex-col gap-3 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent-amber)]/50 sm:p-6 ${showBorder ? "amber-pulse-border" : ""}`}
    >
      {/* Amber glow ring on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-lg opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          boxShadow:
            "0 0 0 1px color-mix(in oklch, var(--accent-amber) 35%, transparent), 0 12px 32px -10px color-mix(in oklch, var(--accent-amber) 35%, transparent)",
        }}
      />
      <div className="relative flex items-center justify-between">
        {Icon ? (
          <span className="flex size-12 items-center justify-center rounded-full border border-[var(--accent-amber)]/40 bg-[var(--accent-amber)]/10">
            <Icon
              className="size-5 text-amber-accent"
              aria-hidden="true"
            />
          </span>
        ) : (
          <span className="size-12" aria-hidden="true" />
        )}
      </div>
      <div className="relative flex flex-col gap-1">
        <span className="text-4xl font-bold leading-none tracking-tight tabular-nums text-foreground md:text-5xl">
          {display}
          {stat.suffix ? (
            <span className="text-amber-accent">{stat.suffix}</span>
          ) : null}
        </span>
        <span className="text-sm font-medium text-muted-foreground">{stat.label}</span>
      </div>
      {/* Subtle bottom accent line */}
      <div className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-gradient-to-r from-transparent via-[var(--accent-amber)]/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
    </article>
  );
}

/**
 * Animate a number from `from` → `to` over ~2s with easeOutExpo.
 * Uses requestAnimationFrame. Returns the current display value (integer).
 * Supports a stagger delay before starting.
 *
 * When `to` changes (e.g. when `animate` flips from false to true), the
 * hook restarts from the current displayed value toward the new target.
 */
function useCountUp(from: number, to: number, duration = 2000, delayMs = 0): number {
  const [value, setValue] = React.useState(from);
  const fromRef = React.useRef(from);
  const rafRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (!to && !from) return;

    // Wait for the stagger delay
    const delayTimer = setTimeout(() => {
      fromRef.current = value;
      const start = performance.now();
      const startVal = fromRef.current;
      const delta = to - startVal;

      if (delta === 0) {
        setValue(to);
        return;
      }

      const tick = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / duration);
        // More dramatic easing: starts fast, slows way down at end
        const eased = easeOutExpo(progress);
        const next = Math.round(startVal + delta * eased);
        setValue(next);

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          setValue(to);
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      clearTimeout(delayTimer);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [to, duration, delayMs]);

  return value;
}

/**
 * easeOutExpo — fast at the start, very slow at the end.
 * Formula: 1 - 2^(-10 * progress) for progress in [0, 1].
 * At progress === 1, returns exactly 1 (avoids NaN / underflow).
 */
function easeOutExpo(progress: number): number {
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;
  return 1 - Math.pow(2, -10 * progress);
}
