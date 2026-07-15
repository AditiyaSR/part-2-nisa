"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Star } from "lucide-react";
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
import type { Testimonial } from "@/types";

export function TestimonialForm({ testimonial }: { testimonial?: Testimonial }) {
  const router = useRouter();
  const isEdit = Boolean(testimonial);

  const [name, setName] = useState(testimonial?.name ?? "");
  const [company, setCompany] = useState(testimonial?.company ?? "");
  const [position, setPosition] = useState(testimonial?.position ?? "");
  const [content, setContent] = useState(testimonial?.content ?? "");
  const [rating, setRating] = useState(testimonial?.rating ?? 5);
  const [order, setOrder] = useState(String(testimonial?.order ?? 0));
  const [active, setActive] = useState(testimonial?.active ?? true);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Nama wajib diisi.");
      return;
    }
    if (!content.trim()) {
      setError("Konten testimoni wajib diisi.");
      return;
    }

    const payload = {
      name: name.trim(),
      company: company.trim() || null,
      position: position.trim() || null,
      content: content.trim(),
      rating,
      order: Number.isFinite(parseInt(order, 10)) ? parseInt(order, 10) : 0,
      active,
    };

    setLoading(true);
    try {
      const url = isEdit
        ? `/api/admin/testimonials/${testimonial!.id}`
        : "/api/admin/testimonials";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || "Gagal menyimpan testimoni");
      }
      toast.success(isEdit ? "Testimoni diperbarui" : "Testimoni dibuat");
      router.push("/admin/testimonials");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan testimoni");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button asChild variant="ghost" size="sm" className="mb-1 -ml-2">
            <Link href="/admin/testimonials">
              <ArrowLeft className="size-4" />
              Kembali
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">
            {isEdit ? "Edit Testimoni" : "Tambah Testimoni"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isEdit
              ? "Memperbarui testimoni yang ada."
              : "Lengkapi form di bawah untuk membuat testimoni baru."}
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
            <CardTitle className="text-base">Konten Testimoni</CardTitle>
            <CardDescription>
              Isi testimoni yang akan ditampilkan pada halaman beranda.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Nama Klien *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama lengkap klien"
                maxLength={120}
                required
                disabled={loading}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="position">Jabatan</Label>
                <Input
                  id="position"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="Misal: Plant Manager"
                  maxLength={120}
                  disabled={loading}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="company">Perusahaan</Label>
                <Input
                  id="company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Misal: PT Kimia Sentosa"
                  maxLength={120}
                  disabled={loading}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="content">Isi Testimoni *</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Testimoni dari klien tentang produk atau layanan kami."
                rows={5}
                maxLength={1000}
                required
                disabled={loading}
              />
              <p className="text-[11px] text-muted-foreground">
                Maksimal 1000 karakter.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label>Rating</Label>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setRating(i + 1)}
                    className="p-0.5 transition-transform hover:scale-110"
                    aria-label={`Rating ${i + 1} bintang`}
                  >
                    <Star
                      className={`size-6 ${
                        i < rating
                          ? "fill-[var(--accent-amber)] text-[var(--accent-amber)]"
                          : "fill-muted text-muted"
                      }`}
                      strokeWidth={1.5}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm text-muted-foreground">
                  {rating}/5
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Status & Urutan</CardTitle>
            <CardDescription>
              Urutan tampilan dan status aktif testimoni.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
            <div className="flex items-center gap-2 pt-1">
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
            <Link href="/admin/testimonials">Batal</Link>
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
              "Buat Testimoni"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
