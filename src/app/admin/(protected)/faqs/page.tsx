import Link from "next/link";
import { HelpCircle, Pencil, Plus } from "lucide-react";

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
import { DeleteButton } from "@/components/admin/delete-button";
import { EmptyState } from "@/components/public/empty-state";

export const dynamic = "force-dynamic";

const CATEGORY_LABELS: Record<string, string> = {
  umum: "Umum",
  produk: "Produk",
  layanan: "Layanan",
  inquiry: "Inquiry",
};

const CATEGORY_VARIANTS: Record<
  string,
  "default" | "secondary" | "outline" | "destructive"
> = {
  umum: "secondary",
  produk: "default",
  layanan: "outline",
  inquiry: "secondary",
};

export default async function AdminFaqsPage() {
  const rows = await db.faq.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">FAQ</h1>
          <p className="text-sm text-muted-foreground">
            Kelola pertanyaan umum yang tampil di beranda. {rows.length} FAQ
            terdaftar.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/faqs/new">
            <Plus className="size-4" />
            Tambah FAQ
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Daftar FAQ</CardTitle>
          <CardDescription>
            Termasuk FAQ tidak aktif. Hanya FAQ aktif yang tampil di beranda.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {rows.length === 0 ? (
            <div className="px-6 pb-6">
              <EmptyState
                icon={HelpCircle}
                title="Belum ada FAQ"
                description="Tambahkan pertanyaan umum pertama untuk ditampilkan di beranda."
                actionLabel="Tambah FAQ"
                actionHref="/admin/faqs/new"
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6 min-w-[280px]">Pertanyaan</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead className="pr-6 text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((f) => (
                    <TableRow key={f.id}>
                      <TableCell className="pl-6 align-top">
                        <Link
                          href={`/admin/faqs/${f.id}`}
                          className="line-clamp-1 font-medium text-foreground hover:underline"
                          title={f.question}
                        >
                          {f.question}
                        </Link>
                      </TableCell>
                      <TableCell className="align-top">
                        <Badge variant={CATEGORY_VARIANTS[f.category] ?? "secondary"}>
                          {CATEGORY_LABELS[f.category] ?? f.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="align-top">
                        {f.active ? (
                          <Badge variant="default">Active</Badge>
                        ) : (
                          <Badge variant="outline">Inactive</Badge>
                        )}
                      </TableCell>
                      <TableCell className="align-top text-sm tabular-nums">
                        {f.order}
                      </TableCell>
                      <TableCell className="pr-6 text-right align-top">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            asChild
                            size="icon"
                            variant="ghost"
                            aria-label="Edit FAQ"
                          >
                            <Link href={`/admin/faqs/${f.id}`}>
                              <Pencil className="size-4" />
                            </Link>
                          </Button>
                          <DeleteButton
                            endpoint={`/api/admin/faqs/${f.id}`}
                            successMessage="FAQ dihapus"
                            errorMessage="Gagal menghapus FAQ"
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
