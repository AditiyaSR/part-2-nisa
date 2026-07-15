import Link from "next/link";
import { Plus, Pencil, Package } from "lucide-react";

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
import { parseSpecs } from "@/lib/api-helpers";
import { DeleteButton } from "@/components/admin/delete-button";
import { EmptyState } from "@/components/public/empty-state";
import type { Category, Product } from "@/types";

export const dynamic = "force-dynamic";

type Row = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  image: string | null;
  categoryId: string | null;
  category: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    type: string;
    icon: string | null;
    order: number;
    active: boolean;
  } | null;
  featured: boolean;
  active: boolean;
  order: number;
  specs: string | null;
  brandEquivalent: string | null;
};

function mapProduct(row: Row): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    shortDescription: row.shortDescription,
    description: row.description,
    image: row.image,
    categoryId: row.categoryId,
    category: row.category
      ? {
          id: row.category.id,
          name: row.category.name,
          slug: row.category.slug,
          description: row.category.description,
          type: row.category.type as Category["type"],
          icon: row.category.icon,
          order: row.category.order,
          active: row.category.active,
        }
      : null,
    featured: row.featured,
    active: row.active,
    order: row.order,
    specs: parseSpecs(row.specs),
    brandEquivalent: row.brandEquivalent,
  };
}

export default async function AdminProductsPage() {
  const rows = await db.product.findMany({
    include: { category: true },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  const products = rows.map((row) => mapProduct(row as unknown as Row));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Produk</h1>
          <p className="text-sm text-muted-foreground">
            Kelola katalog produk. {products.length} produk terdaftar.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">
            <Plus className="size-4" />
            Tambah Produk
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Daftar Produk</CardTitle>
          <CardDescription>
            Termasuk produk tidak aktif dan featured.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {products.length === 0 ? (
            <div className="px-6 pb-6">
              <EmptyState
                icon={Package}
                title="Belum ada produk"
                description="Tambahkan produk pertama untuk memulai katalog."
                actionLabel="Tambah Produk"
                actionHref="/admin/products/new"
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Nama</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Featured</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead className="pr-6 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="pl-6 align-top">
                      <div className="flex flex-col">
                        <Link
                          href={`/admin/products/${p.id}`}
                          className="font-medium text-foreground hover:underline"
                        >
                          {p.name}
                        </Link>
                        <span className="text-xs text-muted-foreground">
                          /{p.slug}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="align-top">
                      {p.category ? (
                        <Badge variant="secondary">{p.category.name}</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Tanpa kategori
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="align-top">
                      {p.featured ? (
                        <Badge>Featured</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="align-top">
                      {p.active ? (
                        <Badge variant="default">Active</Badge>
                      ) : (
                        <Badge variant="outline">Inactive</Badge>
                      )}
                    </TableCell>
                    <TableCell className="align-top text-sm tabular-nums">
                      {p.order}
                    </TableCell>
                    <TableCell className="pr-6 text-right align-top">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          asChild
                          size="icon"
                          variant="ghost"
                          aria-label="Edit produk"
                        >
                          <Link href={`/admin/products/${p.id}`}>
                            <Pencil className="size-4" />
                          </Link>
                        </Button>
                        <DeleteButton
                          endpoint={`/api/admin/products/${p.id}`}
                          successMessage="Produk dihapus"
                          errorMessage="Gagal menghapus produk"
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
