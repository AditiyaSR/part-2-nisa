"use client";

import * as React from "react";
import { useTransition } from "react";
import {
  Hash,
  Loader2,
  MessageSquareText,
  Package,
  Tag,
  Trash2,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import type { CartItem } from "@/types";

export interface InquiryDetail {
  id: string;
  items: CartItem[];
  message: string;
  channel: string;
  createdAt: string | Date;
}

interface InquiryDetailDialogProps {
  inquiry: InquiryDetail;
  trigger?: React.ReactNode;
  /** Called after a successful delete (e.g. to refresh server data). */
  onSuccess?: () => void;
}

/**
 * Admin dialog showing the full contents of a single InquiryLog:
 *  - Header: title + inquiry id (short) + formatted date
 *  - Items list: each CartItem with type badge, name, qty, short description
 *  - Full message text (preserves line breaks via whitespace-pre-wrap)
 *  - Channel badge
 *  - "Hapus Inquiry" button (DELETE + toast + close + onSuccess callback)
 *
 * Long content is scrollable (max-h-[70vh] overflow-y-auto scrollbar-thin).
 */
export function InquiryDetailDialog({
  inquiry,
  trigger,
  onSuccess,
}: InquiryDetailDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [pending, startTransition] = useTransition();

  const formattedDate = React.useMemo(
    () => formatDate(inquiry.createdAt),
    [inquiry.createdAt],
  );

  const shortId = inquiry.id.slice(-8).toUpperCase();

  async function handleDelete() {
    try {
      const res = await fetch(`/api/admin/inquiries/${inquiry.id}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || "Gagal menghapus inquiry");
      }
      toast.success("Inquiry berhasil dihapus");
      setOpen(false);
      onSuccess?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal menghapus inquiry");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? (
        <DialogTrigger asChild>{trigger}</DialogTrigger>
      ) : null}
      <DialogContent className="flex max-h-[85vh] flex-col gap-0 p-0 sm:max-w-2xl">
        {/* Header (fixed) */}
        <DialogHeader className="space-y-2 border-b border-border p-6 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle className="text-lg font-semibold">
              Detail Inquiry
            </DialogTitle>
            <Badge variant="secondary" className="gap-1 font-mono">
              <Hash className="size-3" aria-hidden="true" />
              {shortId}
            </Badge>
            <Badge
              variant="outline"
              className="ml-auto capitalize"
            >
              {inquiry.channel}
            </Badge>
          </div>
          <DialogDescription className="text-xs">
            Diterima pada {formattedDate}
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable body */}
        <ScrollArea className="max-h-[70vh] flex-1 scrollbar-thin">
          <div className="space-y-6 p-6">
            {/* Items */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  Item Inquiry
                </h3>
                <Badge variant="secondary">
                  {inquiry.items.length} item
                </Badge>
              </div>

              {inquiry.items.length === 0 ? (
                <p className="rounded-md border border-dashed border-border bg-muted/40 px-4 py-6 text-center text-sm text-muted-foreground">
                  Tidak ada item pada inquiry ini.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {inquiry.items.map((item, idx) => (
                    <li
                      key={`${item.id}-${idx}`}
                      className="flex items-start gap-3 rounded-md border border-border bg-card p-3"
                    >
                      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-background">
                        {item.type === "service" ? (
                          <Wrench
                            className="size-4 text-amber-accent"
                            aria-hidden="true"
                          />
                        ) : (
                          <Package
                            className="size-4 text-amber-accent"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-foreground">
                            {item.name}
                          </span>
                          <Badge
                            variant="outline"
                            className="gap-1 capitalize"
                          >
                            <Tag className="size-2.5" aria-hidden="true" />
                            {item.type === "service" ? "Jasa" : "Produk"}
                          </Badge>
                          <Badge variant="secondary" className="ml-auto">
                            Qty: {item.qty}
                          </Badge>
                        </div>
                        {item.shortDescription ? (
                          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                            {item.shortDescription}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <Separator />

            {/* Message */}
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <MessageSquareText
                  className="size-4 text-amber-accent"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  Pesan Pelanggan
                </h3>
              </div>
              <div className="rounded-md border border-border bg-muted/40 p-4">
                {inquiry.message?.trim() ? (
                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                    {inquiry.message}
                  </p>
                ) : (
                  <p className="text-sm italic text-muted-foreground">
                    Tidak ada pesan tambahan dari pelanggan.
                  </p>
                )}
              </div>
            </section>
          </div>
        </ScrollArea>

        {/* Footer (fixed) */}
        <div className="flex items-center justify-end gap-2 border-t border-border p-4">
          <Button
            variant="ghost"
            onClick={() => setOpen(false)}
            disabled={pending}
          >
            Tutup
          </Button>
          <Button
            variant="destructive"
            onClick={() => startTransition(handleDelete)}
            disabled={pending}
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="size-4" aria-hidden="true" />
            )}
            Hapus Inquiry
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Format an ISO date string or Date object into a readable id-ID timestamp.
 */
function formatDate(iso: Date | string): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
