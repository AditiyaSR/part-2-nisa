import { db, ok, handleError } from "@/lib/api-helpers";
import type { SiteSettings } from "@/types";

export async function GET() {
  try {
    const row = await db.siteSettings.findUnique({
      where: { id: "singleton" },
    });

    if (!row) {
      return ok(null);
    }

    const data: SiteSettings = {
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

    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}
