"use client";

import { useState, type FormEvent } from "react";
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
import type { Faq } from "@/types";

const CATEGORY_OPTIONS: { value: string; label: string }[] = [
  { value: "umum", label: "Umum" },
  { value: "produk", label: "Produk" },
  { value: "layanan", label: "Layanan" },
  { value: "inquiry", label: "Inquiry" },
];

export function FaqForm({ faq }: { faq?: Faq }) {
  const router = useRouter();
  const isEdit = Boolean(faq);

  const [question, setQuestion] = useState(faq?.question ?? "");
  const [answer, setAnswer] = useState(faq?.answer ?? "");
  const [category, setCategory] = useState(faq?.category ?? "umum");
  const [order, setOrder] = useState(String(faq?.order ?? 0));
  const [active, setActive] = useState(faq?.active ?? true);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!question.trim()) {
      setError("Pertanyaan wajib diisi.");
      return;
    }
    if (!answer.trim()) {
      setError("Jawaban wajib diisi.");
      return;
    }

    const payload = {
      question: question.trim(),
      answer: answer.trim(),
      category,
      order: Number.isFinite(parseInt(order, 10)) ? parseInt(order, 10) : 0,
      active,
    };

    setLoading(true);
    try {
      const url = isEdit
        ? `/api/admin/faqs/${faq!.id}`
        : "/api/admin/faqs";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || "Gagal menyimpan FAQ");
      }
      toast.success(isEdit ? "FAQ diperbarui" : "FAQ dibuat");
      router.push("/admin/faqs");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan FAQ");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button asChild variant="ghost" size="sm" className="mb-1 -ml-2">
            <Link href="/admin/faqs">
              <ArrowLeft className="size-4" />
              Kembali
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">
            {isEdit ? "Edit FAQ" : "Tambah FAQ"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isEdit
              ? "Memperbarui pertanyaan umum yang ada."
              : "Lengkapi form di bawah untuk membuat FAQ baru."}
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
            <CardTitle className="text-base">Konten FAQ</CardTitle>
            <CardDescription>
              Pertanyaan dan jawaban yang akan ditampilkan pada halaman beranda.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="question">Pertanyaan *</Label>
              <Input
                id="question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Misal: Apakah melayani pembuatan mechanical seal sesuai sample?"
                maxLength={300}
                required
                disabled={loading}
              />
              <p className="text-[11px] text-muted-foreground">
                Maksimal 300 karakter.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="answer">Jawaban *</Label>
              <Textarea
                id="answer"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Jawaban lengkap dan jelas untuk pertanyaan di atas."
                rows={6}
                maxLength={2000}
                required
                disabled={loading}
              />
              <p className="text-[11px] text-muted-foreground">
                Maksimal 2000 karakter.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Klasifikasi & Status</CardTitle>
            <CardDescription>
              Kategori, urutan tampilan, dan status aktif.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="category">Kategori</Label>
              <Select
                value={category}
                onValueChange={setCategory}
                disabled={loading}
              >
                <SelectTrigger id="category" className="w-full">
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORY_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[11px] text-muted-foreground">
                FAQ akan dikelompokkan berdasarkan kategori ini pada beranda.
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
                Angka kecil muncul lebih dulu dalam kategori yang sama.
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
            <Link href="/admin/faqs">Batal</Link>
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
              "Buat FAQ"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
