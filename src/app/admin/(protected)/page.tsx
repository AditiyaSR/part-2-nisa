import Link from "next/link";
import {
  Building2,
  FolderTree,
  Image as ImageIcon,
  MessageSquareText,
  Package,
  Plus,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { EmptyState } from "@/components/public/empty-state";
import { InquiryChart } from "@/components/admin/inquiry-chart";
import { PopularProducts } from "@/components/admin/popular-products";

export const dynamic = "force-dynamic";

type CartItemLite = {
  id?: string;
  type?: string;
  name?: string;
  slug?: string;
  qty?: number;
};

function safeParseItems(raw: string): CartItemLite[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as CartItemLite[];
    return [];
  } catch {
    return [];
  }
}

function formatDate(iso: Date | string): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatCard({
  label,
  value,
  icon: Icon,
  hint,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  hint?: string;
}) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardDescription>{label}</CardDescription>
          <div className="flex size-8 items-center justify-center rounded-md border bg-muted">
            <Icon className="size-4 text-muted-foreground" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="text-3xl font-semibold tracking-tight">{value}</div>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  );
}

function QuickAction({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
}) {
  return (
    <Button asChild variant="outline" className="justify-start">
      <Link href={href}>
        <Icon className="size-4" />
        {label}
      </Link>
    </Button>
  );
}

export default async function AdminDashboardPage() {
  const [
    productCount,
    serviceCount,
    categoryCount,
    inquiryCount30d,
    recentInquiries,
  ] = await Promise.all([
    db.product.count(),
    db.service.count(),
    db.category.count(),
    db.inquiryLog.count({
      where: {
        createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
    }),
    db.inquiryLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const recent = recentInquiries.map((r) => ({
    id: r.id,
    items: safeParseItems(r.items),
    message: r.message,
    channel: r.channel,
    createdAt: r.createdAt,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Ringkasan aktivitas konten dan inquiry dari situs.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Produk"
          value={productCount}
          icon={Package}
          hint="Termasuk produk tidak aktif"
        />
        <StatCard
          label="Total Layanan"
          value={serviceCount}
          icon={Wrench}
          hint="Termasuk layanan tidak aktif"
        />
        <StatCard
          label="Total Kategori"
          value={categoryCount}
          icon={FolderTree}
          hint="Kategori produk & layanan"
        />
        <StatCard
          label="Inquiry (30 hari)"
          value={inquiryCount30d}
          icon={MessageSquareText}
          hint="Submission via WhatsApp"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <InquiryChart />
        <PopularProducts />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Aksi Cepat</CardTitle>
          <CardDescription>
            Pintasan untuk menambah atau mengelola konten.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <QuickAction
            href="/admin/products/new"
            label="Tambah Produk"
            icon={Plus}
          />
          <QuickAction
            href="/admin/services/new"
            label="Tambah Layanan"
            icon={Plus}
          />
          <QuickAction href="/admin/hero" label="Edit Hero" icon={ImageIcon} />
          <QuickAction
            href="/admin/profile"
            label="Edit Profil"
            icon={Building2}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Inquiry Terbaru</CardTitle>
          <CardDescription>5 inquiry terakhir via WhatsApp.</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {recent.length === 0 ? (
            <div className="px-6 pb-6">
              <EmptyState
                icon={MessageSquareText}
                title="Belum ada inquiry"
                description="Inquiry yang dikirim lewat form kontak atau cart akan tampil di sini."
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Items</TableHead>
                  <TableHead>Jumlah</TableHead>
                  <TableHead>Pesan</TableHead>
                  <TableHead>Kanal</TableHead>
                  <TableHead className="pr-6 text-right">Tanggal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recent.map((inq) => {
                  const first = inq.items[0];
                  const extra = inq.items.length - 1;
                  return (
                    <TableRow key={inq.id}>
                      <TableCell className="pl-6 align-top">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm font-medium">
                            {first?.name ?? "Tanpa nama"}
                          </span>
                          {extra > 0 && (
                            <Badge variant="secondary" className="w-fit">
                              +{extra} item lainnya
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="align-top">
                        <Badge variant="outline">{inq.items.length} item</Badge>
                      </TableCell>
                      <TableCell className="max-w-[260px] align-top">
                        <p className="line-clamp-2 text-xs text-muted-foreground">
                          {inq.message?.trim()
                            ? inq.message
                            : "Tidak ada pesan tambahan"}
                        </p>
                      </TableCell>
                      <TableCell className="align-top">
                        <Badge variant="default">{inq.channel}</Badge>
                      </TableCell>
                      <TableCell className="pr-6 text-right align-top text-xs text-muted-foreground">
                        {formatDate(inq.createdAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}


