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
import { companyProfileSchema } from "@/lib/validators";
import type { CompanyProfile } from "@/types";

function mapProfile(row: {
  id: string;
  name: string;
  tagline: string | null;
  about: string | null;
  vision: string | null;
  mission: string | null;
  establishedYear: number;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  workingHours: string | null;
  mapEmbedUrl: string | null;
}): CompanyProfile {
  return {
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
}

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const row = await db.companyProfile.findUnique({
      where: { id: "singleton" },
    });

    if (!row) return ok(null);

    return ok(mapProfile(row));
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

    const parsed = companyProfileSchema.safeParse(body);
    if (!parsed.success) return handleZodError(parsed.error);

    const {
      name,
      tagline,
      about,
      vision,
      mission,
      establishedYear,
      address,
      phone,
      whatsapp,
      email,
      workingHours,
      mapEmbedUrl,
    } = parsed.data;

    // Upsert on singleton row
    const upserted = await db.companyProfile.upsert({
      where: { id: "singleton" },
      update: {
        name,
        tagline: tagline ?? null,
        about: about ?? null,
        vision: vision ?? null,
        mission: mission ?? null,
        establishedYear,
        address: address ?? null,
        phone: phone ?? null,
        whatsapp: whatsapp ?? null,
        email: email ? email : null,
        workingHours: workingHours ?? null,
        mapEmbedUrl: mapEmbedUrl ?? null,
      },
      create: {
        id: "singleton",
        name,
        tagline: tagline ?? null,
        about: about ?? null,
        vision: vision ?? null,
        mission: mission ?? null,
        establishedYear,
        address: address ?? null,
        phone: phone ?? null,
        whatsapp: whatsapp ?? null,
        email: email ? email : null,
        workingHours: workingHours ?? null,
        mapEmbedUrl: mapEmbedUrl ?? null,
      },
    });

    return ok(mapProfile(upserted));
  } catch (e) {
    return handleError(e);
  }
}
