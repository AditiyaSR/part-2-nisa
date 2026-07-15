import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "CV. DUTA ENGINEERING — Mechanical Seal, Pump & Industrial Machinery Supplier",
    template: "%s — CV. DUTA ENGINEERING",
  },
  description:
    "CV. DUTA ENGINEERING — General Supplier and Contractor. Supplier, perdagangan, pembuatan, repair, dan maintenance komponen serta mesin industri sejak 2003. Mechanical Seal Made in Japan, Industrial Pump, Repair & Overhaul, Spare Part Mesin Industri.",
  keywords: [
    "mechanical seal",
    "mechanical seal made in japan",
    "cartridge seal",
    "single spring mechanical seal",
    "multi spring mechanical seal",
    "wave spring mechanical seal",
    "metal bellow mechanical seal",
    "repair mechanical seal",
    "lapping mechanical seal",
    "industrial pump",
    "gear motor",
    "mono pump",
    "dosing pump",
    "repair pump",
    "overhaul pump",
    "impeller",
    "shaft",
    "spare part mesin industri",
    "welding alloys",
    "CV Duta Engineering",
  ],
  authors: [{ name: "CV. DUTA ENGINEERING" }],
  metadataBase: new URL("https://dutaengineering.example"),
  robots: { index: true, follow: true },
  openGraph: {
    title: "CV. DUTA ENGINEERING — Mechanical Seal, Pump & Industrial Machinery Supplier",
    description:
      "General Supplier and Contractor. Mechanical Seal Made in Japan, Industrial Pump, Repair & Overhaul, Spare Part Mesin Industri sejak 2003.",
    siteName: "CV. DUTA ENGINEERING",
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "CV. DUTA ENGINEERING",
    description:
      "Mechanical Seal, Industrial Pump & Spare Part Mesin Industri — sejak 2003.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
          <SonnerToaster position="top-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
