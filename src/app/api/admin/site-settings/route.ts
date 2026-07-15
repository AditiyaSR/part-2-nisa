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
import { siteSettingsSchema } from "@/lib/validators";
import type { SiteSettings } from "@/types";

function mapSettings(row: {
  id: string;
  siteName: string;
  logoText: string;
  whatsappNumber: string | null;
  email: string | null;
  address: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string | null;
  ogImage: string | null;
}): SiteSettings {
  return {
    id: row.id,
    siteName: row.siteName,
    logoText: row.logoText,
    whatsappNumber: row.whatsappNumber,
    email: row.email,
    address: row.address,
    metaTitle: row.metaTitle,
    metaDescription: row.metaDescription,
    metaKeywords: row.metaKeywords,
    ogImage: row.ogImage,
  };
}

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const row = await db.siteSettings.findUnique({
      where: { id: "singleton" },
    });

    if (!row) return ok(null);

    return ok(mapSettings(row));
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

    const parsed = siteSettingsSchema.safeParse(body);
    if (!parsed.success) return handleZodError(parsed.error);

    const {
      siteName,
      logoText,
      whatsappNumber,
      email,
      address,
      metaTitle,
      metaDescription,
      metaKeywords,
      ogImage,
    } = parsed.data;

    const upserted = await db.siteSettings.upsert({
      where: { id: "singleton" },
      update: {
        siteName,
        logoText,
        whatsappNumber: whatsappNumber ?? null,
        email: email ? email : null,
        address: address ?? null,
        metaTitle: metaTitle ?? null,
        metaDescription: metaDescription ?? null,
        metaKeywords: metaKeywords ?? null,
        ogImage: ogImage ? ogImage : null,
      },
      create: {
        id: "singleton",
        siteName,
        logoText,
        whatsappNumber: whatsappNumber ?? null,
        email: email ? email : null,
        address: address ?? null,
        metaTitle: metaTitle ?? null,
        metaDescription: metaDescription ?? null,
        metaKeywords: metaKeywords ?? null,
        ogImage: ogImage ? ogImage : null,
      },
    });

    return ok(mapSettings(upserted));
  } catch (e) {
    return handleError(e);
  }
}
