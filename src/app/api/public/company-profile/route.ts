import { db, ok, handleError } from "@/lib/api-helpers";
import type { CompanyProfile } from "@/types";

export async function GET() {
  try {
    const row = await db.companyProfile.findUnique({
      where: { id: "singleton" },
    });

    if (!row) {
      // Don't crash — return null data so frontend can render fallbacks
      return ok(null);
    }

    const data: CompanyProfile = {
      id: row.id,
      name: row.name,
      tagline: row.tagline,
      about: row.about,
      vision: row.vision,
      mission: row.mission,
      establishedYear: row.establishedYear,
      address: row.address,
      phone: row.phone,
      whatsapp: row.whatsapp,
      email: row.email,
      workingHours: row.workingHours,
      mapEmbedUrl: row.mapEmbedUrl,
    };

    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}
