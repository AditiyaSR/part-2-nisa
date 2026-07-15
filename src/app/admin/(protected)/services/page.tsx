import Link from "next/link";
import { Pencil, Plus, Wrench } from "lucide-react";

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
import { parseProcessSteps } from "@/lib/api-helpers";
import { DeleteButton } from "@/components/admin/delete-button";
import { EmptyState } from "@/components/public/empty-state";
import type { Category, Service } from "@/types";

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
  processSteps: string | null;
};

function mapService(row: Row): Service {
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
    processSteps: parseProcessSteps(row.processSteps),
  };
}

export default async function AdminServicesPage() {
  const rows = await db.service.findMany({
    include: { category: true },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  const services = rows.map((row) => mapService(row as unknown as Row));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Layanan</h1>
          <p className="text-sm text-muted-foreground">
            Kelola layanan repair, overhaul, lapping, dan pembuatan.{" "}
            {services.length} layanan terdaftar.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/services/new">
            <Plus className="size-4" />
            Tambah Layanan
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Daftar Layanan</CardTitle>
          <CardDescription>
            Termasuk layanan tidak aktif dan featured.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {services.length === 0 ? (
            <div className="px-6 pb-6">
              <EmptyState
                icon={Wrench}
                title="Belum ada layanan"
                description="Tambahkan layanan pertama untuk memulai."
                actionLabel="Tambah Layanan"
                actionHref="/admin/services/new"
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Nama</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Langkah</TableHead>
                  <TableHead>Featured</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead className="pr-6 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {services.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="pl-6 align-top">
                      <div className="flex flex-col">
                        <Link
                          href={`/admin/services/${s.id}`}
                          className="font-medium text-foreground hover:underline"
                        >
                          {s.name}
                        </Link>
                        <span className="text-xs text-muted-foreground">
                          /{s.slug}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="align-top">
                      {s.category ? (
                        <Badge variant="secondary">{s.category.name}</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Tanpa kategori
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="align-top text-sm tabular-nums">
                      {s.processSteps?.length ?? 0}
                    </TableCell>
                    <TableCell className="align-top">
                      {s.featured ? (
                        <Badge>Featured</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="align-top">
                      {s.active ? (
                        <Badge variant="default">Active</Badge>
                      ) : (
                        <Badge variant="outline">Inactive</Badge>
                      )}
                    </TableCell>
                    <TableCell className="align-top text-sm tabular-nums">
                      {s.order}
                    </TableCell>
                    <TableCell className="pr-6 text-right align-top">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          asChild
                          size="icon"
                          variant="ghost"
                          aria-label="Edit layanan"
                        >
                          <Link href={`/admin/services/${s.id}`}>
                            <Pencil className="size-4" />
                          </Link>
                        </Button>
                        <DeleteButton
                          endpoint={`/api/admin/services/${s.id}`}
                          successMessage="Layanan dihapus"
                          errorMessage="Gagal menghapus layanan"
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
