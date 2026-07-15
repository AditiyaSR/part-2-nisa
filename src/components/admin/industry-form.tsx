"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, RefreshCw } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import type { IndustryServed } from "@/types";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const ICON_HINTS = [
  "Factory",
  "FlaskConical",
  "UtensilsCrossed",
  "Fuel",
  "Zap",
  "FileText",
  "Cog",
  "Wrench",
  "Package",
  "CircleDot",
  "Hammer",
  "Fan",
];

export function IndustryForm({ industry }: { industry?: IndustryServed }) {
  const router = useRouter();
  const isEdit = Boolean(industry);

  const [name, setName] = useState(industry?.name ?? "");
  const [slug, setSlug] = useState(industry?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [description, setDescription] = useState(industry?.description ?? "");
  const [icon, setIcon] = useState(industry?.icon ?? "");
  const [order, setOrder] = useState(String(industry?.order ?? 0));
  const [active, setActive] = useState(industry?.active ?? true);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const slugRef = useRef<HTMLInputElement>(null);

  // Auto-generate slug from name when slug not manually touched
  useEffect(() => {
    if (slugTouched) return;
    setSlug(slugify(name));
  }, [name, slugTouched]);

  function handleSlugChange(value: string) {
    setSlugTouched(true);
    setSlug(slugify(value));
  }

  function regenerateSlug() {
    setSlug(slugify(name));
    setSlugTouched(false);
    toast.info("Slug dibuat ulang dari nama");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Nama industri wajib diisi.");
      return;
    }
    if (!slug.trim() || !/^[a-z0-9-]+$/.test(slug)) {
      setError("Slug hanya boleh huruf kecil, angka, dan strip.");
      return;
    }

    const payload = {
      name: name.trim(),
      slug: slug.trim(),
      description: description.trim() || null,
      icon: icon.trim() || null,
      order: Number.isFinite(parseInt(order, 10)) ? parseInt(order, 10) : 0,
      active,
    };

    setLoading(true);
    try {
      const url = isEdit
        ? `/api/admin/industries/${industry!.id}`
        : "/api/admin/industries";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || "Gagal menyimpan industri");
      }
      toast.success(isEdit ? "Industri diperbarui" : "Industri dibuat");
      router.push("/admin/industries");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan industri");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button asChild variant="ghost" size="sm" className="mb-1 -ml-2">
            <Link href="/admin/industries">
              <ArrowLeft className="size-4" />
              Kembali
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">
            {isEdit ? "Edit Industri" : "Tambah Industri"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isEdit
              ? `Memperbarui "${industry?.name}"`
              : "Lengkapi form di bawah untuk menambah industri yang dilayani."}
          </p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Informasi Industri</CardTitle>
            <CardDescription>
              Nama, slug, dan deskripsi singkat sektor industri.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="name">Nama Industri *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Misal: Manufaktur"
                maxLength={120}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="slug">Slug (URL)</Label>
              <div className="flex gap-2">
                <Input
                  id="slug"
                  ref={slugRef}
                  value={slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="auto-generated"
                  required
                  disabled={loading}
                  className="font-mono text-sm"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={regenerateSlug}
                  disabled={loading}
                  aria-label="Buat ulang slug"
                  title="Buat ulang slug dari nama"
                >
                  <RefreshCw className="size-4" />
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Hanya huruf kecil, angka, dan strip.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="order">Order</Label>
              <Input
                id="order"
                type="number"
                min={0}
                max={9999}
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                disabled={loading}
              />
              <p className="text-[11px] text-muted-foreground">
                Angka kecil muncul lebih dulu.
              </p>
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Deskripsi singkat sektor industri yang dilayani."
                rows={4}
                maxLength={500}
                disabled={loading}
              />
              <p className="text-[11px] text-muted-foreground">
                Maksimal 500 karakter.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ikon & Status</CardTitle>
            <CardDescription>
              Nama ikon Lucide untuk ditampilkan pada card di beranda.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="icon">Nama Ikon Lucide</Label>
              <Input
                id="icon"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="Misal: Factory"
                maxLength={60}
                disabled={loading}
                className="font-mono text-sm"
              />
              <p className="text-[11px] text-muted-foreground">
                Nama komponen ikon dari Lucide React (case-sensitive). Contoh
                yang tersedia: {ICON_HINTS.join(", ")}.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-1 md:col-span-2">
              <Switch
                id="active"
                checked={active}
                onCheckedChange={setActive}
                disabled={loading}
              />
              <Label htmlFor="active" className="cursor-pointer">
                Aktif (tampilkan di beranda)
              </Label>
            </div>
          </CardContent>
        </Card>

        <Separator />

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button asChild variant="outline" type="button">
            <Link href="/admin/industries">Batal</Link>
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Menyimpan…
              </>
            ) : isEdit ? (
              "Simpan Perubahan"
            ) : (
              "Buat Industri"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
