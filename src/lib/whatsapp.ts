/**
 * WhatsApp inquiry builder.
 *
 * Technical choice: we use the `https://wa.me/<number>?text=<encoded>` deep link
 * (instead of `https://api.whatsapp.com/send` or `whatsapp://` scheme) because:
 *  1. wa.me works on both desktop (opens WhatsApp Web) and mobile (opens app),
 *  2. it is the officially documented public deep link by WhatsApp,
 *  3. it does not require any API key / business account,
 *  4. it gracefully falls back to web if the app is not installed.
 *
 * The number is centralized in siteConfig (and overridable via SiteSettings CMS +
 * NEXT_PUBLIC_WHATSAPP_NUMBER env var). We never hardcode it in components.
 */
import type { CartItem } from "@/types";

export interface BuildInquiryInput {
  whatsappNumber: string;
  items: CartItem[];
  customerNote?: string;
  customerName?: string;
  customerCompany?: string;
}

/**
 * Build a professional B2B inquiry message and return the full wa.me URL.
 * Output is safe — special characters are URI-encoded.
 */
export function buildWhatsAppInquiryUrl(input: BuildInquiryInput): string {
  const { whatsappNumber, items, customerNote, customerName, customerCompany } = input;
  const cleanNumber = (whatsappNumber || "").replace(/[^\d]/g, "");

  const lines: string[] = [];
  lines.push("Halo CV. Duta Engineering,");
  lines.push("");
  lines.push("Saya ingin melakukan inquiry untuk produk/jasa berikut:");

  items.forEach((item, idx) => {
    const num = idx + 1;
    const label = item.type === "service" ? "Jasa" : "Produk";
    lines.push("");
    lines.push(`${num}. [${label}] ${item.name}`);
    lines.push(`   Qty: ${item.qty}`);
    if (item.shortDescription) {
      lines.push(`   Keterangan: ${item.shortDescription}`);
    }
  });

  lines.push("");
  if (customerName || customerCompany) {
    const fromParts: string[] = [];
    if (customerName) fromParts.push(customerName);
    if (customerCompany) fromParts.push(customerCompany);
    lines.push(`Dari: ${fromParts.join(" — ")}`);
  }
  if (customerNote && customerNote.trim().length > 0) {
    lines.push("");
    lines.push("Catatan tambahan:");
    lines.push(customerNote.trim());
  }
  lines.push("");
  lines.push("Mohon informasi lebih lanjut terkait spesifikasi, harga, dan ketersediaan.");
  lines.push("");
  lines.push("Terima kasih.");

  const message = lines.join("\n");
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${cleanNumber}?text=${encoded}`;
}

/**
 * Build a simple "contact us" WhatsApp URL with free-form text.
 */
export function buildWhatsAppContactUrl(whatsappNumber: string, message: string): string {
  const cleanNumber = (whatsappNumber || "").replace(/[^\d]/g, "");
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
