import { NextRequest } from "next/server";
import {
  db,
  ok,
  err,
  unauthorized,
  handleZodError,
  handleError,
  requireAdmin,
} from "@/lib/api-helpers";
import { heroSchema } from "@/lib/validators";
import type { HeroSection } from "@/types";

function mapHero(row: {
  id: string;
  headline: string;
  subheadline: string | null;
  primaryCtaText: string;
  primaryCtaHref: string;
  secondaryCtaText: string | null;
  secondaryCtaHref: string | null;
  badgeText: string | null;
}): HeroSection {
  return {
    id: row.id,
    headline: row.headline,
    subheadline: row.subheadline,
    primaryCtaText: row.primaryCtaText,
    primaryCtaHref: row.primaryCtaHref,
    secondaryCtaText: row.secondaryCtaText,
    secondaryCtaHref: row.secondaryCtaHref,
    badgeText: row.badgeText,
  };
}

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const row = await db.heroSection.findUnique({
      where: { id: "singleton" },
    });

    if (!row) return ok(null);

    return ok(mapHero(row));
  } catch (e) {
    return handleError(e);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return err("Body request tidak valid (bukan JSON)", 400);
    }

    const parsed = heroSchema.safeParse(body);
    if (!parsed.success) return handleZodError(parsed.error);

    const {
      headline,
      subheadline,
      primaryCtaText,
      primaryCtaHref,
      secondaryCtaText,
      secondaryCtaHref,
      badgeText,
    } = parsed.data;

    const upserted = await db.heroSection.upsert({
      where: { id: "singleton" },
      update: {
        headline,
        subheadline: subheadline ?? null,
        primaryCtaText,
        primaryCtaHref,
        secondaryCtaText: secondaryCtaText ?? null,
        secondaryCtaHref: secondaryCtaHref ?? null,
        badgeText: badgeText ?? null,
      },
      create: {
        id: "singleton",
        headline,
        subheadline: subheadline ?? null,
        primaryCtaText,
        primaryCtaHref,
        secondaryCtaText: secondaryCtaText ?? null,
        secondaryCtaHref: secondaryCtaHref ?? null,
        badgeText: badgeText ?? null,
      },
    });

    return ok(mapHero(upserted));
  } catch (e) {
    return handleError(e);
  }
}
