"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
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
import type { HeroSection } from "@/types";

export function HeroForm({ initial }: { initial: HeroSection }) {
  const router = useRouter();

  const [headline, setHeadline] = useState(initial.headline);
  const [subheadline, setSubheadline] = useState(initial.subheadline ?? "");
  const [primaryCtaText, setPrimaryCtaText] = useState(initial.primaryCtaText);
  const [primaryCtaHref, setPrimaryCtaHref] = useState(initial.primaryCtaHref);
  const [secondaryCtaText, setSecondaryCtaText] = useState(
    initial.secondaryCtaText ?? ""
  );
  const [secondaryCtaHref, setSecondaryCtaHref] = useState(
    initial.secondaryCtaHref ?? ""
  );
  const [badgeText, setBadgeText] = useState(initial.badgeText ?? "");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!headline.trim()) {
      setError("Headline wajib diisi.");
      return;
    }
    if (!primaryCtaText.trim() || !primaryCtaHref.trim()) {
      setError("Tombol CTA utama (teks & tujuan) wajib diisi.");
      return;
    }

    const payload = {
      headline: headline.trim(),
      subheadline: subheadline.trim() || null,
      primaryCtaText: primaryCtaText.trim(),
      primaryCtaHref: primaryCtaHref.trim(),
      secondaryCtaText: secondaryCtaText.trim() || null,
      secondaryCtaHref: secondaryCtaHref.trim() || null,
      badgeText: badgeText.trim() || null,
    };

    setLoading(true);
    try {
      const res = await fetch("/api/admin/hero", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || "Gagal menyimpan hero");
      }
      toast.success("Hero section disimpan");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan hero");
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
        <h1 className="text-2xl font-semibold tracking-tight">Hero Section</h1>
        <p className="text-sm text-muted-foreground">
          Bagian utama yang tampil di paling atas halaman beranda.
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
            <CardTitle className="text-base">Headline</CardTitle>
            <CardDescription>
              Judul utama dan subjudul di hero.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="headline">Headline *</Label>
              <Input
                id="headline"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                required
                disabled={loading}
                maxLength={200}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="subheadline">Subheadline</Label>
              <Textarea
                id="subheadline"
                value={subheadline}
                onChange={(e) => setSubheadline(e.target.value)}
                rows={3}
                maxLength={500}
                disabled={loading}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="badgeText">Badge Text</Label>
              <Input
                id="badgeText"
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                placeholder="Misal: Mechanical Seal Made in Japan"
                maxLength={120}
                disabled={loading}
              />
              <p className="text-[11px] text-muted-foreground">
                Label kecil di atas headline (opsional).
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tombol CTA</CardTitle>
            <CardDescription>
              Tombol utama dan sekunder di hero.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="primaryCtaText">Teks CTA Utama *</Label>
              <Input
                id="primaryCtaText"
                value={primaryCtaText}
                onChange={(e) => setPrimaryCtaText(e.target.value)}
                required
                disabled={loading}
                maxLength={60}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="primaryCtaHref">Tujuan CTA Utama *</Label>
              <Input
                id="primaryCtaHref"
                value={primaryCtaHref}
                onChange={(e) => setPrimaryCtaHref(e.target.value)}
                required
                disabled={loading}
                placeholder="/products"
                maxLength={200}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="secondaryCtaText">Teks CTA Sekunder</Label>
              <Input
                id="secondaryCtaText"
                value={secondaryCtaText}
                onChange={(e) => setSecondaryCtaText(e.target.value)}
                placeholder="Hubungi Kami"
                maxLength={60}
                disabled={loading}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="secondaryCtaHref">Tujuan CTA Sekunder</Label>
              <Input
                id="secondaryCtaHref"
                value={secondaryCtaHref}
                onChange={(e) => setSecondaryCtaHref(e.target.value)}
                placeholder="/contact"
                maxLength={200}
                disabled={loading}
              />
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
              "Simpan Hero"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
