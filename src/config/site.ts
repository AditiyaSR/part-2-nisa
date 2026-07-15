/**
 * Centralized site configuration for CV. DUTA ENGINEERING
 * WhatsApp number lives here as the single source of truth (also editable via admin).
 * For production, override via env vars (NEXT_PUBLIC_WHATSAPP_NUMBER, etc).
 */
export const siteConfig = {
  name: "CV. DUTA ENGINEERING",
  legalName: "CV. DUTA ENGINEERING",
  shortName: "DUTA ENGINEERING",
  tagline: "General Supplier & Contractor — Mechanical Seal, Pump & Industrial Machinery",
  description:
    "CV. DUTA ENGINEERING — supplier, perdagangan, pembuatan, repair, dan maintenance komponen serta mesin industri sejak tahun 2003. Mechanical Seal Made in Japan, Industrial Pump, Repair & Overhaul, Spare Part Mesin Industri.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://dutaengineering.example",
  establishedYear: 2003,
  // WhatsApp number in international format without "+" or spaces (e.g. 62812XXXXXXXX)
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6281234567890",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@dutaengineering.example",
  address: "Indonesia",
  workingHours: "Senin – Jumat, 08.00 – 17.00 WIB",
  // Nav menu
  nav: [
    { label: "Beranda", href: "/" },
    { label: "Produk", href: "/products" },
    { label: "Layanan", href: "/services" },
    { label: "Tentang", href: "/about" },
    { label: "Kontak", href: "/contact" },
  ],
  // Social (kosongkan jika tidak ada — jangan mengarang)
  social: {
    instagram: "",
    linkedin: "",
    facebook: "",
  },
} as const;

export type SiteConfig = typeof siteConfig;
