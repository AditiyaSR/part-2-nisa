import { db } from "@/lib/db";
import { CompanyProfileForm } from "@/components/admin/company-profile-form";
import type { CompanyProfile } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const row = await db.companyProfile.findUnique({
    where: { id: "singleton" },
  });

  const initial: CompanyProfile = {
    id: "singleton",
    name: row?.name ?? "CV. DUTA ENGINEERING",
    tagline: row?.tagline ?? "",
    about: row?.about ?? "",
    vision: row?.vision ?? "",
    mission: row?.mission ?? "",
    establishedYear: row?.establishedYear ?? 2003,
    address: row?.address ?? "",
    phone: row?.phone ?? "",
    whatsapp: row?.whatsapp ?? "",
    email: row?.email ?? "",
    workingHours: row?.workingHours ?? "",
    mapEmbedUrl: row?.mapEmbedUrl ?? "",
  };

  return <CompanyProfileForm initial={initial} />;
}
