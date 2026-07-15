import { db } from "@/lib/db";
import { HeroForm } from "@/components/admin/hero-form";
import type { HeroSection } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminHeroPage() {
  const row = await db.heroSection.findUnique({
    where: { id: "singleton" },
  });

  const initial: HeroSection = row
    ? {
        id: row.id,
        headline: row.headline,
        subheadline: row.subheadline,
        primaryCtaText: row.primaryCtaText,
        primaryCtaHref: row.primaryCtaHref,
        secondaryCtaText: row.secondaryCtaText,
        secondaryCtaHref: row.secondaryCtaHref,
        badgeText: row.badgeText,
      }
    : {
        id: "singleton",
        headline: "Mechanical Seal, Pump & Industrial Machinery",
        subheadline:
          "Supplier, perdagangan, pembuatan, repair, dan maintenance komponen serta mesin industri sejak 2003.",
        primaryCtaText: "Request Inquiry",
        primaryCtaHref: "/products",
        secondaryCtaText: "",
        secondaryCtaHref: "",
        badgeText: "",
      };

  return <HeroForm initial={initial} />;
}
