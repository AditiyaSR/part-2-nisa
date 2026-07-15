"use client";

import * as React from "react";
import { ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "duta-cookie-consent";
type ConsentValue = "accepted" | "rejected";

/**
 * CookieConsent
 *
 * Fixed bottom banner that appears once per browser until the user has chosen
 * "Setuju" or "Tolak". Persists the choice in localStorage under the key
 * `duta-cookie-consent` (values: "accepted" | "rejected").
 *
 * Implementation notes:
 *  - localStorage is read inside useEffect to avoid SSR/hydration mismatches.
 *  - Banner slides in from the bottom using CSS transition.
 *  - On mobile: icon + text on top, buttons stacked below. On >=sm: row layout.
 *  - Card-style banner using border + shadow + backdrop blur.
 */
export function CookieConsent() {
  const [decision, setDecision] = React.useState<ConsentValue | null | undefined>(
    undefined,
  );

  React.useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "accepted" || stored === "rejected") {
        setDecision(stored);
      } else {
        setDecision(null);
      }
    } catch {
      // localStorage may be disabled (private mode, etc.) — just hide banner.
      setDecision("rejected");
    }
  }, []);

  const persist = React.useCallback((value: ConsentValue) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // ignore write failures
    }
    setDecision(value);
  }, []);

  // `undefined` = still reading localStorage on first paint → render nothing.
  // `null`       = no decision yet → show banner.
  // `accepted|rejected` → hide banner.
  if (decision !== null) return null;

  return (
    <div
      role="region"
      aria-label="Pemberitahuan cookie"
      className={cn(
        "fixed inset-x-0 bottom-0 z-50 px-4 pb-4 sm:px-6 sm:pb-6",
        "animate-[cookie-slide-up_400ms_ease-out]",
      )}
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-4 rounded-xl border border-border bg-background/95 p-4 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:gap-6 sm:p-5">
        <div className="flex flex-1 items-start gap-3 sm:items-center">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[var(--accent-amber)]/40 bg-[var(--accent-amber)]/10">
            <ShieldCheck
              className="size-5 text-amber-accent"
              aria-hidden="true"
            />
          </span>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Kami menggunakan cookie untuk meningkatkan pengalaman browsing
            Anda. Dengan terus menggunakan situs ini, Anda menyetujui kebijakan
            cookie kami.
          </p>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={() => persist("rejected")}
            className="w-full sm:w-auto"
          >
            Tolak
          </Button>
          <Button
            type="button"
            onClick={() => persist("accepted")}
            className="w-full sm:w-auto"
          >
            Setuju
          </Button>
        </div>
      </div>

      <style jsx>{`
        @keyframes cookie-slide-up {
          from {
            opacity: 0;
            transform: translateY(100%);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
