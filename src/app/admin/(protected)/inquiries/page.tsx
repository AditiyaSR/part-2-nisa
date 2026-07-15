import {
  Download,
  Eye,
  MessageSquareText,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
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
import { db } from "@/lib/db";
import { DeleteButton } from "@/components/admin/delete-button";
import {
  InquiryDetailDialog,
  type InquiryDetail,
} from "@/components/admin/inquiry-detail-dialog";
import { EmptyState } from "@/components/public/empty-state";
import type { CartItem } from "@/types";

export const dynamic = "force-dynamic";

/**
 * Admin → Inquiry list.
 *
 * Fetches the most recent 50 inquiries directly via Prisma (server component,
 * no fetch-to-self). Items JSON is parsed into CartItem[] before rendering.
 */
export default async function AdminInquiriesPage() {
  const [rows, total] = await Promise.all([
    db.inquiryLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    db.inquiryLog.count(),
  ]);

  const inquiries: InquiryDetail[] = rows.map((r) => ({
    id: r.id,
    items: parseItems(r.items),
    message: r.message,
    channel: r.channel,
    createdAt: r.createdAt,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Inquiry</h1>
            <Badge variant="secondary">{total} total</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Daftar inquiry yang dikirim pelanggan melalui WhatsApp atau form
            kontak.
          </p>
        </div>
        {total > 0 ? (
          <Button asChild variant="outline" size="sm">
            <a href="/api/admin/inquiries/export" download>
              <Download className="size-4" aria-hidden="true" />
              Export CSV
            </a>
          </Button>
        ) : null}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Daftar Inquiry</CardTitle>
          <CardDescription>
            Menampilkan {inquiries.length} inquiry terbaru (maks. 50).
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {inquiries.length === 0 ? (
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
                  <TableHead className="pl-6">Tanggal</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Jumlah</TableHead>
                  <TableHead className="min-w-[220px]">Pesan</TableHead>
                  <TableHead>Kanal</TableHead>
                  <TableHead className="pr-6 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inquiries.map((inq) => {
                  const first = inq.items[0];
                  const extra = inq.items.length - 1;
                  const totalQty = inq.items.reduce(
                    (sum, item) => sum + (item.qty || 0),
                    0,
                  );
                  return (
                    <TableRow key={inq.id}>
                      <TableCell className="pl-6 align-top">
                        <span className="text-xs text-muted-foreground">
                          {formatDate(inq.createdAt)}
                        </span>
                      </TableCell>
                      <TableCell className="align-top">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm font-medium text-foreground">
                            {first?.name ?? "Tanpa nama"}
                          </span>
                          {extra > 0 ? (
                            <Badge variant="secondary" className="w-fit">
                              +{extra} item lainnya
                            </Badge>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="align-top">
                        <Badge variant="outline" className="tabular-nums">
                          {totalQty}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[260px] align-top">
                        <p className="line-clamp-2 text-xs text-muted-foreground">
                          {inq.message?.trim()
                            ? inq.message
                            : "Tidak ada pesan tambahan"}
                        </p>
                      </TableCell>
                      <TableCell className="align-top">
                        <Badge variant="default" className="capitalize">
                          {inq.channel}
                        </Badge>
                      </TableCell>
                      <TableCell className="pr-6 text-right align-top">
                        <div className="flex items-center justify-end gap-1">
                          <InquiryDetailDialog
                            inquiry={inq}
                            trigger={
                              <Button
                                size="sm"
                                variant="ghost"
                                aria-label="Lihat detail inquiry"
                              >
                                <Eye className="size-4" />
                                <span className="hidden sm:inline">
                                  Lihat Detail
                                </span>
                              </Button>
                            }
                          />
                          <DeleteButton
                            endpoint={`/api/admin/inquiries/${inq.id}`}
                            label="Hapus"
                            successMessage="Inquiry dihapus"
                            errorMessage="Gagal menghapus inquiry"
                            size="icon"
                          />
                        </div>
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

/**
 * Safely parse the `items` JSON string stored on InquiryLog.
 * Returns an empty array on invalid JSON or non-array payload.
 */
function parseItems(raw: string): CartItem[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as CartItem[];
    return [];
  } catch {
    return [];
  }
}

/**
 * Format an ISO date string / Date into id-ID short date+time.
 */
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
