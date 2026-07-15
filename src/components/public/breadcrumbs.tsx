import * as React from "react";
import Link from "next/link";
import { ChevronRight, House, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: LucideIcon;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

/**
 * Reusable breadcrumb navigation — server component.
 *
 * - Renders a horizontal list separated by `ChevronRight` icons.
 * - The first item is typically "Home" with a House icon.
 * - Items with `href` render as `<Link>` (muted, hover foreground).
 * - The last item is the current page — plain text, `text-foreground`.
 * - Wrapped in `<nav aria-label="breadcrumb">` for accessibility.
 * - Compact, no background — designed to sit at the top of detail pages.
 */
export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  if (items.length === 0) return null;

  const lastIndex = items.length - 1;

  return (
    <nav aria-label="breadcrumb" className={cn("w-full", className)}>
      <ol
        className="flex flex-wrap items-center gap-1.5 text-sm"
        itemScope
        itemType="https://schema.org/BreadcrumbList"
      >
        {items.map((item, idx) => {
          const isLast = idx === lastIndex;
          const isHome = idx === 0;
          const Icon = item.icon ?? (isHome ? House : undefined);
          const position = idx + 1;

          return (
            <li
              key={`${item.label}-${idx}`}
              className="inline-flex items-center gap-1.5"
              itemProp="itemListElement"
              itemScope
              itemType="https://schema.org/ListItem"
            >
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
                  itemProp="item"
                >
                  {Icon ? (
                    <Icon
                      className="size-3.5"
                      aria-hidden="true"
                      strokeWidth={1.75}
                    />
                  ) : null}
                  <span itemProp="name">{item.label}</span>
                </Link>
              ) : (
                <span
                  className="inline-flex items-center gap-1 font-medium text-foreground"
                  aria-current={isLast ? "page" : undefined}
                  itemProp="name"
                >
                  {Icon ? (
                    <Icon
                      className="size-3.5"
                      aria-hidden="true"
                      strokeWidth={1.75}
                    />
                  ) : null}
                  {item.label}
                </span>
              )}

              <meta itemProp="position" content={String(position)} />

              {!isLast ? (
                <ChevronRight
                  className="size-3.5 shrink-0 text-muted-foreground/60"
                  aria-hidden="true"
                  strokeWidth={2}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
