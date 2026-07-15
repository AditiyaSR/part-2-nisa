"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, MessageCircle, Settings } from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import type { SiteSettings } from "@/types";

export function SiteSettingsForm({ initial }: { initial: SiteSettings }) {
  const router = useRouter();

  const [siteName, setSiteName] = useState(initial.siteName);
  const [logoText, setLogoText] = useState(initial.logoText);
  const [whatsappNumber, setWhatsappNumber] = useState(
    initial.whatsappNumber ?? ""
  );
  const [email, setEmail] = useState(initial.email ?? "");
  const [address, setAddress] = useState(initial.address ?? "");
  const [metaTitle, setMetaTitle] = useState(initial.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = useState(
    initial.metaDescription ?? ""
  );
  const [metaKeywords, setMetaKeywords] = useState(initial.metaKeywords ?? "");
  const [ogImage, setOgImage] = useState(initial.ogImage ?? "");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!siteName.trim()) {
      setError("Nama situs wajib diisi.");
      return;
    }
    if (!logoText.trim()) {
      setError("Logo text wajib diisi.");
      return;
    }

    const payload = {
      siteName: siteName.trim(),
      logoText: logoText.trim(),
      whatsappNumber: whatsappNumber.trim() || null,
      email: email.trim() || "",
      address: address.trim() || null,
      metaTitle: metaTitle.trim() || null,
      metaDescription: metaDescription.trim() || null,
      metaKeywords: metaKeywords.trim() || null,
      ogImage: ogImage.trim() || "",
    };

    setLoading(true);
    try {
      const res = await fetch("/api/admin/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || "Gagal menyimpan pengaturan");
      }
      toast.success("Pengaturan situs disimpan");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan pengaturan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-1 -ml-2">
          <Link href="/admin">
            <ArrowLeft className="size-4" />
            Kembali ke Dashboard
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight">
          Pengaturan Situs
        </h1>
        <p className="text-sm text-muted-foreground">
          Konfigurasi global situs (identitas, kontak default, SEO).
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Settings className="size-4 text-muted-foreground" />
              Identitas Situs
            </CardTitle>
            <CardDescription>
              Nama situs dan teks logo global.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="siteName">Nama Situs *</Label>
              <Input
                id="siteName"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                required
                disabled={loading}
                maxLength={120}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="logoText">Teks Logo *</Label>
              <Input
                id="logoText"
                value={logoText}
                onChange={(e) => setLogoText(e.target.value)}
                required
                disabled={loading}
                maxLength={60}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Kontak Default</CardTitle>
            <CardDescription>
              Digunakan sebagai fallback bila profil perusahaan kosong.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="whatsappNumber" className="flex items-center gap-1.5">
                <MessageCircle className="size-3.5 text-muted-foreground" />
                Nomor WhatsApp
              </Label>
              <Input
                id="whatsappNumber"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="6281234567890"
                maxLength={30}
                disabled={loading}
              />
              <p className="text-[11px] text-muted-foreground">
                Format internasional tanpa "+" atau spasi.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="info@…"
                maxLength={120}
                disabled={loading}
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="address">Alamat</Label>
              <Textarea
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
                maxLength={500}
                disabled={loading}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">SEO & Open Graph</CardTitle>
            <CardDescription>
              Metadata untuk mesin pencari dan media sosial.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="metaTitle">Meta Title</Label>
              <Input
                id="metaTitle"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                maxLength={180}
                disabled={loading}
              />
              <p className="text-[11px] text-muted-foreground">
                Judul untuk hasil pencarian (max 180 karakter).
              </p>
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="metaDescription">Meta Description</Label>
              <Textarea
                id="metaDescription"
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                rows={3}
                maxLength={400}
                disabled={loading}
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="metaKeywords">Meta Keywords</Label>
              <Input
                id="metaKeywords"
                value={metaKeywords}
                onChange={(e) => setMetaKeywords(e.target.value)}
                placeholder="mechanical seal, industrial pump, spare part"
                maxLength={400}
                disabled={loading}
              />
              <p className="text-[11px] text-muted-foreground">
                Pisahkan dengan koma.
              </p>
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="ogImage">OG Image URL</Label>
              <Input
                id="ogImage"
                type="url"
                value={ogImage}
                onChange={(e) => setOgImage(e.target.value)}
                placeholder="https://…/og-image.png"
                disabled={loading}
              />
              <p className="text-[11px] text-muted-foreground">
                Gambar untuk preview saat dibagikan di media sosial.
              </p>
            </div>
          </CardContent>
        </Card>

        <Separator />

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button asChild variant="outline" type="button">
            <Link href="/admin">Batal</Link>
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Menyimpan…
              </>
            ) : (
              "Simpan Pengaturan"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
