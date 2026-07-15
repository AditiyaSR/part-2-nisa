import { db, ok, handleError } from "@/lib/api-helpers";
import type { HeroSection } from "@/types";

export async function GET() {
  try {
    const row = await db.heroSection.findUnique({
      where: { id: "singleton" },
    });

    if (!row) {
      return ok(null);
    }

    const data: HeroSection = {
      id: row.id,
      headline: row.headline,
      subheadline: row.subheadline,
      primaryCtaText: row.primaryCtaText,
      primaryCtaHref: row.primaryCtaHref,
      secondaryCtaText: row.secondaryCtaText,
      secondaryCtaHref: row.secondaryCtaHref,
      badgeText: row.badgeText,
    };

    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}
