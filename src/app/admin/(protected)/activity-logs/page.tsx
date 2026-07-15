"use client";

import * as React from "react";
import { ScrollText, Loader2, AlertCircle } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ActivityLogEntry {
  id: string;
  adminId: string | null;
  adminName: string | null;
  action: string;
  entity: string | null;
  entityId: string | null;
  details: string | null;
  createdAt: string;
}

const PAGE_SIZE = 20;

function getActionBadgeVariant(
  action: string
): "default" | "secondary" | "destructive" | "outline" {
  if (action.startsWith("create")) return "default";
  if (action.startsWith("update")) return "secondary";
  if (action.startsWith("delete")) return "destructive";
  if (action === "login") return "outline";
  return "secondary";
}

function getActionBadgeColor(action: string): string {
  if (action.startsWith("create"))
    return "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
  if (action.startsWith("update"))
    return "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400";
  if (action.startsWith("delete"))
    return "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400";
  if (action === "login")
    return "border-slate-400/40 bg-slate-400/10 text-slate-600 dark:text-slate-400";
  return "";
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function parseDetails(raw: string | null): string {
  if (!raw) return "-";
  try {
    const obj = JSON.parse(raw);
    return Object.entries(obj)
      .map(([k, v]) => `${k}: ${v}`)
      .join(", ");
  } catch {
    return raw;
  }
}

export default function ActivityLogsPage() {
  const [logs, setLogs] = React.useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [page, setPage] = React.useState(1);

  React.useEffect(() => {
    async function fetchLogs() {
      try {
        const res = await fetch("/api/admin/activity-logs");
        const json = await res.json();
        if (!json?.ok) throw new Error(json?.error || "Gagal memuat log");
        setLogs(json.data.logs);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Gagal memuat log aktivitas"
        );
      } finally {
        setLoading(false);
      }
    }
    fetchLogs();
  }, []);

  const totalPages = Math.max(1, Math.ceil(logs.length / PAGE_SIZE));
  const paginated = logs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-sm text-muted-foreground">
          Memuat log aktivitas…
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 py-20">
        <AlertCircle className="size-8 text-destructive" />
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Log Aktivitas
        </h1>
        <p className="text-sm text-muted-foreground">
          Riwayat aktivitas admin untuk audit trail.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md border border-border bg-muted">
              <ScrollText className="size-5 text-amber-accent" />
            </div>
            <div>
              <CardTitle className="text-base">Riwayat Aktivitas</CardTitle>
              <CardDescription>
                {logs.length} entri ditemukan
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <ScrollText className="size-10 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">
                Belum ada aktivitas yang tercatat.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="whitespace-nowrap">Waktu</TableHead>
                      <TableHead>Admin</TableHead>
                      <TableHead>Aksi</TableHead>
                      <TableHead>Entitas</TableHead>
                      <TableHead className="hidden md:table-cell">
                        Detail
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginated.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                          {formatTime(log.createdAt)}
                        </TableCell>
                        <TableCell className="text-sm">
                          {log.adminName || (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={getActionBadgeVariant(log.action)}
                            className={`gap-1 border text-[11px] font-medium ${getActionBadgeColor(log.action)}`}
                          >
                            {log.action}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {log.entity || (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="hidden max-w-[200px] truncate text-xs text-muted-foreground md:table-cell">
                          {parseDetails(log.details)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    Menampilkan {(page - 1) * PAGE_SIZE + 1}–
                    {Math.min(page * PAGE_SIZE, logs.length)} dari {logs.length}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      Sebelumnya
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                    >
                      Selanjutnya
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
