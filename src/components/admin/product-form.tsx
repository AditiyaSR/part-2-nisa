"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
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
import type { Category, Product, SpecPair } from "@/types";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function ProductForm({
  product,
  categories,
}: {
  product?: Product;
  categories: Category[];
}) {
  const router = useRouter();
  const isEdit = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [shortDescription, setShortDescription] = useState(
    product?.shortDescription ?? ""
  );
  const [description, setDescription] = useState(product?.description ?? "");
  const [image, setImage] = useState(product?.image ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "__none__");
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [active, setActive] = useState(product?.active ?? true);
  const [order, setOrder] = useState(String(product?.order ?? 0));
  const [brandEquivalent, setBrandEquivalent] = useState(
    product?.brandEquivalent ?? ""
  );
  const [specs, setSpecs] = useState<SpecPair[]>(
    product?.specs && product.specs.length > 0
      ? product.specs.map((s) => ({ label: s.label, value: s.value }))
      : [{ label: "", value: "" }]
  );
  const [images, setImages] = useState<string[]>(
    product?.images && product.images.length > 0
      ? product.images
      : []
  );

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

  function updateSpec(idx: number, key: keyof SpecPair, value: string) {
    setSpecs((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [key]: value } : s))
    );
  }

  function addSpec() {
    setSpecs((prev) => [...prev, { label: "", value: "" }]);
  }

  function removeSpec(idx: number) {
    setSpecs((prev) =>
      prev.length === 1 ? prev : prev.filter((_, i) => i !== idx)
    );
  }

  function updateImage(idx: number, value: string) {
    setImages((prev) => prev.map((img, i) => (i === idx ? value : img)));
  }

  function addImage() {
    setImages((prev) => [...prev, ""]);
  }

  function removeImage(idx: number) {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Nama produk wajib diisi.");
      return;
    }
    if (!slug.trim() || !/^[a-z0-9-]+$/.test(slug)) {
      setError("Slug hanya boleh huruf kecil, angka, dan strip.");
      return;
    }

    // Filter out empty spec rows
    const cleanSpecs = specs
      .filter((s) => s.label.trim() || s.value.trim())
      .map((s) => ({ label: s.label.trim(), value: s.value.trim() }));

    const payload = {
      name: name.trim(),
      slug: slug.trim(),
      shortDescription: shortDescription.trim() || null,
      description: description.trim() || null,
      image: image.trim() || "",
      categoryId: categoryId === "__none__" ? null : categoryId,
      featured,
      active,
      order: Number.isFinite(parseInt(order, 10)) ? parseInt(order, 10) : 0,
      brandEquivalent: brandEquivalent.trim() || null,
      specs: cleanSpecs.length > 0 ? cleanSpecs : null,
      images: images.filter((img) => img.trim()).length > 0
        ? images.filter((img) => img.trim())
        : null,
    };

    setLoading(true);
    try {
      const url = isEdit
        ? `/api/admin/products/${product!.id}`
        : "/api/admin/products";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || "Gagal menyimpan produk");
      }
      toast.success(isEdit ? "Produk diperbarui" : "Produk dibuat");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan produk");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button asChild variant="ghost" size="sm" className="mb-1 -ml-2">
            <Link href="/admin/products">
              <ArrowLeft className="size-4" />
              Kembali
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">
            {isEdit ? "Edit Produk" : "Tambah Produk"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isEdit
              ? `Memperbarui "${product?.name}"`
              : "Lengkapi form di bawah untuk membuat produk baru."}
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
            <CardTitle className="text-base">Informasi Dasar</CardTitle>
            <CardDescription>
              Nama, slug, dan deskripsi utama produk.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="name">Nama Produk *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Misal: Single Spring Mechanical Seal"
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
              <Label htmlFor="shortDescription">Deskripsi Singkat</Label>
              <Input
                id="shortDescription"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Satu kalimat untuk card produk"
                maxLength={300}
                disabled={loading}
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="description">Deskripsi Lengkap</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Penjelasan detail produk"
                rows={6}
                maxLength={5000}
                disabled={loading}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Klasifikasi & Tampilan</CardTitle>
            <CardDescription>
              Kategori, featured, dan status aktif.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="categoryId">Kategori</Label>
              <Select
                value={categoryId}
                onValueChange={setCategoryId}
                disabled={loading}
              >
                <SelectTrigger id="categoryId" className="w-full">
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Tanpa kategori</SelectItem>
                  {categories.length === 0 ? (
                    <SelectItem value="__empty__" disabled>
                      Tidak ada kategori produk aktif
                    </SelectItem>
                  ) : (
                    categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {categories.length === 0 && (
                <p className="text-[11px] text-muted-foreground">
                  Buat kategori produk terlebih dahulu di menu Kategori.
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="image">URL Gambar</Label>
              <Input
                id="image"
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://…/product.jpg"
                disabled={loading}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="brandEquivalent">Brand Equivalent</Label>
              <Input
                id="brandEquivalent"
                value={brandEquivalent}
                onChange={(e) => setBrandEquivalent(e.target.value)}
                placeholder="Misal: Burgmann / John Crane / EagleBurgmann"
                maxLength={200}
                disabled={loading}
              />
              <p className="text-[11px] text-muted-foreground">
                Brand yang dapat dibuat equivalent-nya (opsional).
              </p>
            </div>
            <div className="flex items-center gap-6 pt-1">
              <div className="flex items-center gap-2">
                <Switch
                  id="featured"
                  checked={featured}
                  onCheckedChange={setFeatured}
                  disabled={loading}
                />
                <Label htmlFor="featured" className="cursor-pointer">
                  Featured
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="active"
                  checked={active}
                  onCheckedChange={setActive}
                  disabled={loading}
                />
                <Label htmlFor="active" className="cursor-pointer">
                  Aktif
                </Label>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Galeri Gambar</CardTitle>
            <CardDescription>
              Tambahkan beberapa URL gambar untuk galeri produk. Gambar utama menggunakan field “URL Gambar” di atas.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {images.map((img, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]"
              >
                <Input
                  aria-label={`Gambar URL ${idx + 1}`}
                  value={img}
                  onChange={(e) => updateImage(idx, e.target.value)}
                  placeholder="https://…/product-detail.jpg"
                  maxLength={1000}
                  disabled={loading}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive"
                  onClick={() => removeImage(idx)}
                  disabled={loading}
                  aria-label="Hapus gambar"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addImage}
              disabled={loading || images.length >= 10}
            >
              <Plus className="size-4" />
              Tambah Gambar
            </Button>
            {images.length >= 10 && (
              <p className="text-[11px] text-muted-foreground">
                Maksimal 10 gambar tambahan.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Spesifikasi Teknis</CardTitle>
            <CardDescription>
              Daftar pasangan label-nilai untuk spesifikasi produk.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {specs.map((spec, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]"
              >
                <Input
                  aria-label={`Spec label ${idx + 1}`}
                  value={spec.label}
                  onChange={(e) => updateSpec(idx, "label", e.target.value)}
                  placeholder="Label (misal: Pressure)"
                  maxLength={80}
                  disabled={loading}
                />
                <Input
                  aria-label={`Spec value ${idx + 1}`}
                  value={spec.value}
                  onChange={(e) => updateSpec(idx, "value", e.target.value)}
                  placeholder="Nilai (misal: 1.2 MPa)"
                  maxLength={200}
                  disabled={loading}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive"
                  onClick={() => removeSpec(idx)}
                  disabled={loading || specs.length === 1}
                  aria-label="Hapus spec"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addSpec}
              disabled={loading}
            >
              <Plus className="size-4" />
              Tambah Spec
            </Button>
          </CardContent>
        </Card>

        <Separator />

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button asChild variant="outline" type="button">
            <Link href="/admin/products">Batal</Link>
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
              "Buat Produk"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
