import { db } from "@/lib/db";
import { SiteSettingsForm } from "@/components/admin/site-settings-form";
import type { SiteSettings } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const row = await db.siteSettings.findUnique({
    where: { id: "singleton" },
  });

  const initial: SiteSettings = {
    id: "singleton",
    siteName: row?.siteName ?? "CV. DUTA ENGINEERING",
    logoText: row?.logoText ?? "DUTA ENGINEERING",
    whatsappNumber: row?.whatsappNumber ?? "",
    email: row?.email ?? "",
    address: row?.address ?? "",
    metaTitle: row?.metaTitle ?? "",
    metaDescription: row?.metaDescription ?? "",
    metaKeywords: row?.metaKeywords ?? "",
    ogImage: row?.ogImage ?? "",
  };

  return <SiteSettingsForm initial={initial} />;
}
