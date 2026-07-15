"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Clock,
  Globe,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Target,
  Eye,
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
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import type { CompanyProfile } from "@/types";

export function CompanyProfileForm({
  initial,
}: {
  initial: CompanyProfile;
}) {
  const router = useRouter();

  const [name, setName] = useState(initial.name);
  const [tagline, setTagline] = useState(initial.tagline ?? "");
  const [about, setAbout] = useState(initial.about ?? "");
  const [vision, setVision] = useState(initial.vision ?? "");
  const [mission, setMission] = useState(initial.mission ?? "");
  const [establishedYear, setEstablishedYear] = useState(
    String(initial.establishedYear ?? 2003)
  );
  const [address, setAddress] = useState(initial.address ?? "");
  const [phone, setPhone] = useState(initial.phone ?? "");
  const [whatsapp, setWhatsapp] = useState(initial.whatsapp ?? "");
  const [email, setEmail] = useState(initial.email ?? "");
  const [workingHours, setWorkingHours] = useState(initial.workingHours ?? "");
  const [mapEmbedUrl, setMapEmbedUrl] = useState(initial.mapEmbedUrl ?? "");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Nama perusahaan wajib diisi.");
      return;
    }

    const yearNum = parseInt(establishedYear, 10);
    if (!Number.isFinite(yearNum) || yearNum < 1900 || yearNum > 2100) {
      setError("Tahun berdiri tidak valid (1900–2100).");
      return;
    }

    const payload = {
      name: name.trim(),
      tagline: tagline.trim() || null,
      about: about.trim() || null,
      vision: vision.trim() || null,
      mission: mission.trim() || null,
      establishedYear: yearNum,
      address: address.trim() || null,
      phone: phone.trim() || null,
      whatsapp: whatsapp.trim() || null,
      email: email.trim() || "",
      workingHours: workingHours.trim() || null,
      mapEmbedUrl: mapEmbedUrl.trim() || null,
    };

    setLoading(true);
    try {
      const res = await fetch("/api/admin/company-profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || "Gagal menyimpan profil");
      }
      toast.success("Profil perusahaan disimpan");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan profil");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-1 -ml-2">
          <Link href="/admin">
            <ArrowLeft className="size-4" />
            Kembali ke Dashboard
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight">
          Profil Perusahaan
        </h1>
        <p className="text-sm text-muted-foreground">
          Informasi yang tampil di halaman Tentang dan Kontak.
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
              <Building2 className="size-4 text-muted-foreground" />
              Identitas Perusahaan
            </CardTitle>
            <CardDescription>
              Nama resmi, tagline, dan tahun berdiri.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="name">Nama Perusahaan *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
                maxLength={200}
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="tagline">Tagline</Label>
              <Input
                id="tagline"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Misal: General Supplier & Contractor"
                disabled={loading}
                maxLength={300}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="establishedYear">Tahun Berdiri</Label>
              <Input
                id="establishedYear"
                type="number"
                min={1900}
                max={2100}
                value={establishedYear}
                onChange={(e) => setEstablishedYear(e.target.value)}
                disabled={loading}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cerita & Visi Misi</CardTitle>
            <CardDescription>
              Teks yang menjelaskan perusahaan.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="about">Tentang Perusahaan</Label>
              <Textarea
                id="about"
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                rows={6}
                maxLength={5000}
                disabled={loading}
                placeholder="Deskripsi panjang tentang sejarah dan kapabilitas perusahaan"
              />
              <p className="text-[11px] text-muted-foreground">
                Pisahkan paragraf dengan baris kosong.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="vision" className="flex items-center gap-1.5">
                  <Eye className="size-3.5 text-muted-foreground" />
                  Visi
                </Label>
                <Textarea
                  id="vision"
                  value={vision}
                  onChange={(e) => setVision(e.target.value)}
                  rows={4}
                  maxLength={2000}
                  disabled={loading}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mission" className="flex items-center gap-1.5">
                  <Target className="size-3.5 text-muted-foreground" />
                  Misi
                </Label>
                <Textarea
                  id="mission"
                  value={mission}
                  onChange={(e) => setMission(e.target.value)}
                  rows={4}
                  maxLength={2000}
                  disabled={loading}
                />
                <p className="text-[11px] text-muted-foreground">
                  Pisahkan tiap poin misi dengan baris baru.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Kontak</CardTitle>
            <CardDescription>
              Detail kontak yang tampil publik.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="address" className="flex items-center gap-1.5">
                <MapPin className="size-3.5 text-muted-foreground" />
                Alamat
              </Label>
              <Textarea
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
                maxLength={500}
                disabled={loading}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="workingHours" className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-muted-foreground" />
                Jam Kerja
              </Label>
              <Input
                id="workingHours"
                value={workingHours}
                onChange={(e) => setWorkingHours(e.target.value)}
                placeholder="Misal: Senin – Jumat, 08.00 – 17.00 WIB"
                maxLength={120}
                disabled={loading}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone" className="flex items-center gap-1.5">
                <Phone className="size-3.5 text-muted-foreground" />
                Telepon
              </Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+62…"
                maxLength={40}
                disabled={loading}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="whatsapp" className="flex items-center gap-1.5">
                <MessageCircle className="size-3.5 text-muted-foreground" />
                WhatsApp (format: 628XXXXXXXXXXX)
              </Label>
              <Input
                id="whatsapp"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="6281234567890"
                maxLength={40}
                disabled={loading}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="flex items-center gap-1.5">
                <Mail className="size-3.5 text-muted-foreground" />
                Email
              </Label>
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
            <div className="space-y-1.5">
              <Label htmlFor="mapEmbedUrl" className="flex items-center gap-1.5">
                <Globe className="size-3.5 text-muted-foreground" />
                URL Embed Google Maps
              </Label>
              <Input
                id="mapEmbedUrl"
                type="url"
                value={mapEmbedUrl}
                onChange={(e) => setMapEmbedUrl(e.target.value)}
                placeholder="https://www.google.com/maps/embed?…"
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
              "Simpan Profil"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
