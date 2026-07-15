"use client";

import * as React from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Faq } from "@/types";

const categoryLabels: Record<string, string> = {
  umum: "Umum",
  produk: "Produk",
  layanan: "Layanan",
  inquiry: "Inquiry",
};

// Display order: produk → layanan → inquiry → umum
const categoryOrder = ["produk", "layanan", "inquiry", "umum"];

type FaqGroup = { category: string; items: Faq[] };

/**
 * FAQ accordion (client) — receives already-fetched FAQs as props and groups
 * them by category for display. Uses shadcn Accordion (single, collapsible).
 *
 * Premium styling: bordered industrial cards, amber chevron rotation on open,
 * subtle hover, and a WhatsApp CTA below.
 */
export function FaqAccordion({
  faqs,
  whatsappUrl,
}: {
  faqs: Faq[];
  whatsappUrl: string;
}) {
  const groups: FaqGroup[] = React.useMemo(() => {
    return categoryOrder
      .map((cat) => ({
        category: cat,
        items: faqs.filter((f) => f.category === cat),
      }))
      .filter((g) => g.items.length > 0);
  }, [faqs]);

  if (groups.length === 0) return null;

  return (
    <div className="mx-auto mt-10 max-w-3xl">
      <Accordion type="single" collapsible className="flex flex-col gap-6">
        {groups.map((group) => (
          <div key={group.category} className="flex flex-col gap-2">
            <span className="section-eyebrow">
              <span
                className="inline-block h-px w-6 bg-[var(--accent-amber)]"
                aria-hidden="true"
              />
              {categoryLabels[group.category] || group.category}
            </span>

            <div className="flex flex-col gap-3">
              {group.items.map((faq) => {
                const itemId = `faq-${faq.id}`;
                return (
                  <AccordionItem
                    key={faq.id}
                    value={itemId}
                    className="industrial-card overflow-hidden rounded-lg border border-border bg-card px-5 data-[state=open]:border-[var(--accent-amber)]/40"
                  >
                    <AccordionTrigger className="text-left text-base font-semibold text-foreground hover:no-underline">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </div>
          </div>
        ))}
      </Accordion>

      <div className="mt-10 flex justify-center">
        <Link
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline-industrial"
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          Pertanyaan lain? Hubungi kami via WhatsApp
        </Link>
      </div>
    </div>
  );
}
