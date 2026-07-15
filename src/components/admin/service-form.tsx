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
import type { Category, ProcessStep, Service } from "@/types";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function ServiceForm({
  service,
  categories,
}: {
  service?: Service;
  categories: Category[];
}) {
  const router = useRouter();
  const isEdit = Boolean(service);

  const [name, setName] = useState(service?.name ?? "");
  const [slug, setSlug] = useState(service?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [shortDescription, setShortDescription] = useState(
    service?.shortDescription ?? ""
  );
  const [description, setDescription] = useState(service?.description ?? "");
  const [image, setImage] = useState(service?.image ?? "");
  const [categoryId, setCategoryId] = useState(service?.categoryId ?? "__none__");
  const [featured, setFeatured] = useState(service?.featured ?? false);
  const [active, setActive] = useState(service?.active ?? true);
  const [order, setOrder] = useState(String(service?.order ?? 0));
  const [steps, setSteps] = useState<ProcessStep[]>(
    service?.processSteps && service.processSteps.length > 0
      ? service.processSteps.map((s) => ({
          title: s.title,
          description: s.description,
        }))
      : [{ title: "", description: "" }]
  );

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

  function updateStep(idx: number, key: keyof ProcessStep, value: string) {
    setSteps((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [key]: value } : s))
    );
  }

  function addStep() {
    setSteps((prev) => [...prev, { title: "", description: "" }]);
  }

  function removeStep(idx: number) {
    setSteps((prev) =>
      prev.length === 1 ? prev : prev.filter((_, i) => i !== idx)
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Nama layanan wajib diisi.");
      return;
    }
    if (!slug.trim() || !/^[a-z0-9-]+$/.test(slug)) {
      setError("Slug hanya boleh huruf kecil, angka, dan strip.");
      return;
    }

    const cleanSteps = steps
      .filter((s) => s.title.trim() || s.description.trim())
      .map((s) => ({
        title: s.title.trim(),
        description: s.description.trim(),
      }));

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
      processSteps: cleanSteps.length > 0 ? cleanSteps : null,
    };

    setLoading(true);
    try {
      const url = isEdit
        ? `/api/admin/services/${service!.id}`
        : "/api/admin/services";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || "Gagal menyimpan layanan");
      }
      toast.success(isEdit ? "Layanan diperbarui" : "Layanan dibuat");
      router.push("/admin/services");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan layanan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button asChild variant="ghost" size="sm" className="mb-1 -ml-2">
            <Link href="/admin/services">
              <ArrowLeft className="size-4" />
              Kembali
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">
            {isEdit ? "Edit Layanan" : "Tambah Layanan"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isEdit
              ? `Memperbarui "${service?.name}"`
              : "Lengkapi form di bawah untuk membuat layanan baru."}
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
              Nama, slug, dan deskripsi utama layanan.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="name">Nama Layanan *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Misal: Repair & Overhaul Centrifugal Pump"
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
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="shortDescription">Deskripsi Singkat</Label>
              <Input
                id="shortDescription"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Satu kalimat untuk card layanan"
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
                placeholder="Penjelasan detail layanan"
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
                      Tidak ada kategori layanan aktif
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
                  Buat kategori layanan terlebih dahulu di menu Kategori.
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
                placeholder="https://…/service.jpg"
                disabled={loading}
              />
            </div>
            <div className="flex items-center gap-6 pt-1 md:col-span-2">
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
            <CardTitle className="text-base">Langkah Proses</CardTitle>
            <CardDescription>
              Urutan langkah kerja untuk layanan ini.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {steps.map((step, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-md border p-3"
              >
                <div className="flex items-center gap-2">
                  <span className="flex size-6 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                    {idx + 1}
                  </span>
                  <Input
                    aria-label={`Langkah ${idx + 1} judul`}
                    value={step.title}
                    onChange={(e) => updateStep(idx, "title", e.target.value)}
                    placeholder="Judul langkah (misal: Inspeksi awal)"
                    maxLength={120}
                    disabled={loading}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    onClick={() => removeStep(idx)}
                    disabled={loading || steps.length === 1}
                    aria-label="Hapus langkah"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
                <Textarea
                  aria-label={`Langkah ${idx + 1} deskripsi`}
                  value={step.description}
                  onChange={(e) =>
                    updateStep(idx, "description", e.target.value)
                  }
                  placeholder="Deskripsi singkat langkah ini"
                  rows={2}
                  maxLength={400}
                  disabled={loading}
                />
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addStep}
              disabled={loading}
            >
              <Plus className="size-4" />
              Tambah Langkah
            </Button>
          </CardContent>
        </Card>

        <Separator />

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button asChild variant="outline" type="button">
            <Link href="/admin/services">Batal</Link>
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
              "Buat Layanan"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
