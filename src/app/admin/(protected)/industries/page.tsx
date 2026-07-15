import Link from "next/link";
import { Factory, Pencil, Plus } from "lucide-react";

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

export default async function AdminIndustriesPage() {
  const rows = await db.industryServed.findMany({
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Industri</h1>
          <p className="text-sm text-muted-foreground">
            Kelola sektor industri yang dilayani. {rows.length} industri
            terdaftar.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/industries/new">
            <Plus className="size-4" />
            Tambah Industri
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Daftar Industri</CardTitle>
          <CardDescription>
            Termasuk industri tidak aktif. Hanya industri aktif yang tampil di
            beranda.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {rows.length === 0 ? (
            <div className="px-6 pb-6">
              <EmptyState
                icon={Factory}
                title="Belum ada industri"
                description="Tambahkan sektor industri pertama yang dilayani."
                actionLabel="Tambah Industri"
                actionHref="/admin/industries/new"
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6 min-w-[200px]">Nama</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Ikon</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="pr-6 text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((ind) => (
                    <TableRow key={ind.id}>
                      <TableCell className="pl-6 align-top">
                        <Link
                          href={`/admin/industries/${ind.id}`}
                          className="font-medium text-foreground hover:underline"
                        >
                          {ind.name}
                        </Link>
                      </TableCell>
                      <TableCell className="align-top">
                        <span className="font-mono text-xs text-muted-foreground">
                          /{ind.slug}
                        </span>
                      </TableCell>
                      <TableCell className="align-top">
                        {ind.icon ? (
                          <Badge variant="secondary" className="font-mono">
                            {ind.icon}
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="align-top text-sm tabular-nums">
                        {ind.order}
                      </TableCell>
                      <TableCell className="align-top">
                        {ind.active ? (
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
                            aria-label="Edit industri"
                          >
                            <Link href={`/admin/industries/${ind.id}`}>
                              <Pencil className="size-4" />
                            </Link>
                          </Button>
                          <DeleteButton
                            endpoint={`/api/admin/industries/${ind.id}`}
                            successMessage="Industri dihapus"
                            errorMessage="Gagal menghapus industri"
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
