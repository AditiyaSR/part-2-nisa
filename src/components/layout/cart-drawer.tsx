"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Minus,
  Package,
  Plus,
  Send,
  ShoppingCart,
  Trash2,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/stores/cart";
import { siteConfig } from "@/config/site";
import { buildWhatsAppInquiryUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

/**
 * Stable sub-component (declared at module scope) that renders the right
 * Lucide icon based on the cart item's type. Declaring at module scope
 * and rendering concrete icons via switch avoids the
 * react-hooks/static-components rule that forbids creating component
 * references during render.
 */
function ItemTypeGlyph({
  type,
  className,
  strokeWidth = 1.5,
}: {
  type: "product" | "service";
  className?: string;
  strokeWidth?: number;
}) {
  if (type === "service") {
    return <Wrench className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
  return <Package className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

/**
 * Right-side inquiry cart drawer.
 * - Controlled by useCart isOpen/closeCart.
 * - Empty state with "Lihat Katalog" CTA.
 * - Item list (scrollable): image/icon fallback, name (link), type badge,
 *   qty stepper (- n +), remove button.
 * - Sticky footer: total summary, customer note textarea, name + company
 *   inputs, primary "Kirim Inquiry via WhatsApp" + secondary "Kosongkan".
 * - Send: builds wa.me URL via buildWhatsAppInquiryUrl, opens new tab,
 *   POSTs to /api/public/inquiry to log, shows success toast, clears cart.
 */
export function CartDrawer() {
  const isOpen = useCart((s) => s.isOpen);
  const closeCart = useCart((s) => s.closeCart);
  const items = useCart((s) => s.items);
  const totalQty = useCart((s) => s.totalQty);
  const updateQty = useCart((s) => s.updateQty);
  const removeItem = useCart((s) => s.removeItem);
  const clear = useCart((s) => s.clear);

  const [customerNote, setCustomerNote] = React.useState("");
  const [customerName, setCustomerName] = React.useState("");
  const [customerCompany, setCustomerCompany] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const isEmpty = items.length === 0;

  const handleSendInquiry = async () => {
    if (isEmpty || submitting) return;
    setSubmitting(true);
    try {
      const url = buildWhatsAppInquiryUrl({
        whatsappNumber: siteConfig.whatsappNumber,
        items,
        customerNote,
        customerName,
        customerCompany,
      });

      // Open WhatsApp deep link in a new tab.
      window.open(url, "_blank", "noopener,noreferrer");

      // Fire-and-await: log inquiry to backend for record-keeping.
      // Failure here does not block the user — WhatsApp is already opened.
      try {
        await fetch("/api/public/inquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: items.map((i) => ({
              id: i.id,
              type: i.type,
              name: i.name,
              slug: i.slug,
              qty: i.qty,
              image: i.image ?? null,
              shortDescription: i.shortDescription ?? null,
            })),
            message: customerNote,
            customerName,
            customerCompany,
          }),
        });
      } catch {
        // Non-blocking: WhatsApp deep link is the primary channel.
      }

      toast.success("Inquiry terkirim via WhatsApp", {
        description: "Tim kami akan segera menghubungi Anda.",
      });

      clear();
      setCustomerNote("");
      setCustomerName("");
      setCustomerCompany("");
      closeCart();
    } finally {
      setSubmitting(false);
    }
  };

  const handleClear = () => {
    clear();
    setCustomerNote("");
    setCustomerName("");
    setCustomerCompany("");
    toast.info("Inquiry list dikosongkan");
  };

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(o) => {
        if (!o) closeCart();
      }}
    >
      <SheetContent
        side="right"
        className={cn(
          "flex w-full flex-col gap-0 p-0 sm:max-w-lg",
          // Make sure the built-in close (top-4 right-4) has breathing room
        )}
      >
        <SheetHeader className="gap-2 border-b border-border pr-12">
          <SheetTitle className="flex items-center gap-2 text-base">
            <ShoppingCart className="size-5 text-amber-accent" aria-hidden="true" />
            Inquiry List
            {totalQty > 0 ? (
              <Badge className="border-transparent bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)]">
                {totalQty}
              </Badge>
            ) : null}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Daftar produk dan layanan yang akan dikirim sebagai inquiry via WhatsApp.
          </SheetDescription>
        </SheetHeader>

        {isEmpty ? (
          /* ===== Empty state ===== */
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <div className="flex size-16 items-center justify-center rounded-full border border-border bg-muted">
              <ShoppingCart
                className="size-7 text-muted-foreground"
                aria-hidden="true"
                strokeWidth={1.5}
              />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-foreground">
                Inquiry list kosong
              </h3>
              <p className="mx-auto max-w-xs text-sm text-muted-foreground">
                Tambahkan produk atau layanan untuk mengirim inquiry via WhatsApp.
              </p>
            </div>
            <Button asChild className="btn-industrial">
              <Link
                href="/products"
                onClick={() => closeCart()}
              >
                Lihat Katalog
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        ) : (
          <React.Fragment>
            {/* ===== Scrollable item list ===== */}
            <div className="flex-1 min-h-0 overflow-y-auto scrollbar-thin p-4">
              <ul className="flex flex-col gap-3">
                {items.map((item) => {
                  const linkHref =
                    item.type === "service" ? "/services" : "/products";
                  return (
                    <li
                      key={`${item.type}-${item.id}`}
                      className="flex gap-3 rounded-md border border-border bg-card p-3"
                    >
                      {/* Image / icon fallback */}
                      <div className="relative size-16 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
                            <ItemTypeGlyph
                              type={item.type}
                              className="size-6 text-amber-accent/70"
                            />
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={linkHref}
                            onClick={() => closeCart()}
                            className="line-clamp-2 text-sm font-semibold text-foreground transition-colors hover:text-amber-accent"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id, item.type)}
                            aria-label={`Hapus ${item.name}`}
                            className="shrink-0 rounded p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </div>

                        <Badge
                          variant="secondary"
                          className="w-fit text-[10px]"
                        >
                          {item.type === "service" ? "Jasa" : "Produk"}
                        </Badge>

                        {/* Qty stepper */}
                        <div className="mt-1 flex items-center gap-2">
                          <div className="flex items-center rounded-md border border-border">
                            <button
                              type="button"
                              onClick={() =>
                                updateQty(item.id, item.type, item.qty - 1)
                              }
                              aria-label={`Kurangi jumlah ${item.name}`}
                              className="flex size-7 items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                            >
                              <Minus className="size-3.5" aria-hidden="true" />
                            </button>
                            <span
                              className="min-w-8 text-center text-sm font-semibold tabular-nums"
                              aria-live="polite"
                            >
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQty(item.id, item.type, item.qty + 1)
                              }
                              aria-label={`Tambah jumlah ${item.name}`}
                              className="flex size-7 items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                            >
                              <Plus className="size-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {item.qty} unit
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* ===== Sticky footer ===== */}
            <SheetFooter className="gap-3 border-t border-border bg-card/60 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total item</span>
                <span className="font-semibold text-foreground">
                  {totalQty} unit ({items.length} jenis)
                </span>
              </div>

              <Separator />

              <div className="flex flex-col gap-2">
                <Textarea
                  placeholder="Catatan tambahan untuk inquiry (opsional)"
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  rows={2}
                  className="resize-none text-sm"
                  maxLength={2000}
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Input
                    placeholder="Nama (opsional)"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="text-sm"
                    maxLength={200}
                  />
                  <Input
                    placeholder="Perusahaan (opsional)"
                    value={customerCompany}
                    onChange={(e) => setCustomerCompany(e.target.value)}
                    className="text-sm"
                    maxLength={200}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleSendInquiry}
                  disabled={submitting}
                  className="btn-industrial flex-1 disabled:pointer-events-none disabled:opacity-50"
                >
                  <Send className="size-4" aria-hidden="true" />
                  {submitting ? "Mengirim..." : "Kirim Inquiry via WhatsApp"}
                </button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClear}
                  disabled={submitting}
                  className="sm:w-auto"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  Kosongkan
                </Button>
              </div>
            </SheetFooter>
          </React.Fragment>
        )}
      </SheetContent>
    </Sheet>
  );
}
