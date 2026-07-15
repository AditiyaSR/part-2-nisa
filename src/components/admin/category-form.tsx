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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import type { Category, CategoryType } from "@/types";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function CategoryForm({ category }: { category?: Category }) {
  const router = useRouter();
  const isEdit = Boolean(category);

  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [type, setType] = useState<CategoryType>(category?.type ?? "product");
  const [description, setDescription] = useState(category?.description ?? "");
  const [icon, setIcon] = useState(category?.icon ?? "");
  const [order, setOrder] = useState(String(category?.order ?? 0));
  const [active, setActive] = useState(category?.active ?? true);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const slugRef = useRef<HTMLInputElement>(null);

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
      setError("Nama kategori wajib diisi.");
      return;
    }
    if (!slug.trim() || !/^[a-z0-9-]+$/.test(slug)) {
      setError("Slug hanya boleh huruf kecil, angka, dan strip.");
      return;
    }

    const payload = {
      name: name.trim(),
      slug: slug.trim(),
      type,
      description: description.trim() || null,
      icon: icon.trim() || null,
      order: Number.isFinite(parseInt(order, 10)) ? parseInt(order, 10) : 0,
      active,
    };

    setLoading(true);
    try {
      const url = isEdit
        ? `/api/admin/categories/${category!.id}`
        : "/api/admin/categories";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || "Gagal menyimpan kategori");
      }
      toast.success(isEdit ? "Kategori diperbarui" : "Kategori dibuat");
      router.push("/admin/categories");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan kategori");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-1 -ml-2">
          <Link href="/admin/categories">
            <ArrowLeft className="size-4" />
            Kembali
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight">
          {isEdit ? "Edit Kategori" : "Tambah Kategori"}
        </h1>
        <p className="text-sm text-muted-foreground">
          Kategori digunakan untuk mengelompokkan produk atau layanan.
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
            <CardTitle className="text-base">Informasi Kategori</CardTitle>
            <CardDescription>
              Nama, slug, dan tipe kategori.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="name">Nama Kategori *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Misal: Mechanical Seal"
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
              <Label htmlFor="type">Tipe</Label>
              <Select
                value={type}
                onValueChange={(v) => setType(v as CategoryType)}
                disabled={loading}
              >
                <SelectTrigger id="type" className="w-full">
                  <SelectValue placeholder="Pilih tipe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="product">Produk</SelectItem>
                  <SelectItem value="service">Layanan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Deskripsi singkat kategori"
                rows={3}
                maxLength={600}
                disabled={loading}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="icon">Icon (Lucide name)</Label>
              <Input
                id="icon"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="Misal: CircleDot, Wrench, Flame"
                maxLength={60}
                disabled={loading}
              />
              <p className="text-[11px] text-muted-foreground">
                Nama ikon dari Lucide React (opsional).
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
            </div>
            <div className="flex items-center gap-2 pt-1 md:col-span-2">
              <Switch
                id="active"
                checked={active}
                onCheckedChange={setActive}
                disabled={loading}
              />
              <Label htmlFor="active" className="cursor-pointer">
                Aktif (tampil di situs publik)
              </Label>
            </div>
          </CardContent>
        </Card>

        <Separator />

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button asChild variant="outline" type="button">
            <Link href="/admin/categories">Batal</Link>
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
              "Buat Kategori"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
