import * as React from "react";
import {
  CalendarClock,
  CircleDot,
  Cog,
  Flame,
  Wrench,
  type LucideIcon,
} from "lucide-react";

interface TrustItem {
  icon: LucideIcon;
  label: string;
}

const items: TrustItem[] = [
  { icon: CalendarClock, label: "Sejak 2003" },
  { icon: CircleDot, label: "Mechanical Seal Made in Japan" },
  { icon: Wrench, label: "Repair & Overhaul Pump" },
  { icon: Cog, label: "Custom Spare Part" },
  { icon: Flame, label: "Welding Alloys" },
];

/**
 * Thin trust indicator bar — horizontal scroll on mobile, equal grid on desktop.
 * Border-y, bg-card. Server component.
 */
export function TrustBar() {
  return (
    <section
      className="border-y border-border bg-card"
      aria-label="Keunggulan CV. DUTA ENGINEERING"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ul className="flex w-full snap-x items-stretch gap-4 overflow-x-auto py-4 scrollbar-thin sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible lg:grid-cols-5">
          {items.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex min-w-[220px] shrink-0 snap-start items-center gap-3 sm:min-w-0"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-background">
                <Icon className="size-4 text-amber-accent" aria-hidden="true" />
              </span>
              <span className="text-sm font-medium leading-tight text-foreground">
                {label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
