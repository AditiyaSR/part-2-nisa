import Link from "next/link";
import { MessageSquareQuote, Pencil, Plus, Star } from "lucide-react";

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

export default async function AdminTestimonialsPage() {
  const rows = await db.testimonial.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Testimoni</h1>
          <p className="text-sm text-muted-foreground">
            Kelola testimoni klien yang tampil di beranda. {rows.length} testimoni
            terdaftar.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/testimonials/new">
            <Plus className="size-4" />
            Tambah Testimoni
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Daftar Testimoni</CardTitle>
          <CardDescription>
            Termasuk testimoni tidak aktif. Hanya testimoni aktif yang tampil di
            beranda.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {rows.length === 0 ? (
            <div className="px-6 pb-6">
              <EmptyState
                icon={MessageSquareQuote}
                title="Belum ada testimoni"
                description="Tambahkan testimoni pertama dari klien untuk ditampilkan di beranda."
                actionLabel="Tambah Testimoni"
                actionHref="/admin/testimonials/new"
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6 min-w-[180px]">Nama</TableHead>
                    <TableHead>Perusahaan</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead className="pr-6 text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="pl-6 align-top">
                        <Link
                          href={`/admin/testimonials/${row.id}`}
                          className="font-medium text-foreground hover:underline"
                        >
                          {row.name}
                        </Link>
                        {row.position && (
                          <p className="text-xs text-muted-foreground">
                            {row.position}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="align-top text-sm text-muted-foreground">
                        {row.company || "-"}
                      </TableCell>
                      <TableCell className="align-top">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }, (_, i) => (
                            <Star
                              key={i}
                              className={`size-3 ${
                                i < row.rating
                                  ? "fill-[var(--accent-amber)] text-[var(--accent-amber)]"
                                  : "fill-muted text-muted"
                              }`}
                              aria-hidden="true"
                              strokeWidth={1.5}
                            />
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="align-top">
                        {row.active ? (
                          <Badge variant="default">Active</Badge>
                        ) : (
                          <Badge variant="outline">Inactive</Badge>
                        )}
                      </TableCell>
                      <TableCell className="align-top text-sm tabular-nums">
                        {row.order}
                      </TableCell>
                      <TableCell className="pr-6 text-right align-top">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            asChild
                            size="icon"
                            variant="ghost"
                            aria-label="Edit testimoni"
                          >
                            <Link href={`/admin/testimonials/${row.id}`}>
                              <Pencil className="size-4" />
                            </Link>
                          </Button>
                          <DeleteButton
                            endpoint={`/api/admin/testimonials/${row.id}`}
                            successMessage="Testimoni dihapus"
                            errorMessage="Gagal menghapus testimoni"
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
