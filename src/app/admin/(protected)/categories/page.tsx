import Link from "next/link";
import { FolderTree, Pencil, Plus } from "lucide-react";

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

export default async function AdminCategoriesPage() {
  const categories = await db.category.findMany({
    orderBy: [{ type: "asc" }, { order: "asc" }, { name: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Kategori</h1>
          <p className="text-sm text-muted-foreground">
            Kategori produk dan layanan. {categories.length} kategori terdaftar.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/categories/new">
            <Plus className="size-4" />
            Tambah Kategori
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Daftar Kategori</CardTitle>
          <CardDescription>
            Kelompok konten untuk produk & layanan.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {categories.length === 0 ? (
            <div className="px-6 pb-6">
              <EmptyState
                icon={FolderTree}
                title="Belum ada kategori"
                description="Tambahkan kategori pertama untuk mengelompokkan produk dan layanan."
                actionLabel="Tambah Kategori"
                actionHref="/admin/categories/new"
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Nama</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Tipe</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-6 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="pl-6 align-top">
                      <div className="flex flex-col">
                        <Link
                          href={`/admin/categories/${c.id}`}
                          className="font-medium text-foreground hover:underline"
                        >
                          {c.name}
                        </Link>
                        {c.description && (
                          <span className="line-clamp-1 max-w-[280px] text-xs text-muted-foreground">
                            {c.description}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="align-top">
                      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                        {c.slug}
                      </code>
                    </TableCell>
                    <TableCell className="align-top">
                      {c.type === "product" ? (
                        <Badge variant="default">Produk</Badge>
                      ) : (
                        <Badge variant="secondary">Layanan</Badge>
                      )}
                    </TableCell>
                    <TableCell className="align-top text-sm tabular-nums">
                      {c.order}
                    </TableCell>
                    <TableCell className="align-top">
                      {c.active ? (
                        <Badge variant="default">Active</Badge>
                      ) : (
                        <Badge variant="outline">Inactive</Badge>
                      )}
                    </TableCell>
                    <TableCell className="pr-6 text-right align-top">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          asChild
                          size="icon"
                          variant="ghost"
                          aria-label="Edit kategori"
                        >
                          <Link href={`/admin/categories/${c.id}`}>
                            <Pencil className="size-4" />
                          </Link>
                        </Button>
                        <DeleteButton
                          endpoint={`/api/admin/categories/${c.id}`}
                          successMessage="Kategori dihapus"
                          errorMessage="Gagal menghapus kategori"
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
