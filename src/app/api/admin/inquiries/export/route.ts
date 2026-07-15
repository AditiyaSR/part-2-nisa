/**
 * Admin API: export all inquiries as CSV.
 * Admin-guarded. Returns text/csv with proper headers.
 *
 * CSV columns: ID, Tanggal, Kanal, Jumlah Item, Total Qty, Nama Customer,
 *              Perusahaan, Items (summary), Pesan
 */
import { NextResponse } from "next/server";
import { db, requireAdmin, unauthorized } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

function escapeCsv(value: string): string {
  // RFC 4180: wrap in quotes, escape internal quotes by doubling
  if (value.includes(",") || value.includes('"') || value.includes("\n") || value.includes("\r")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorized();

  try {
    const inquiries = await db.inquiryLog.findMany({
      orderBy: { createdAt: "desc" },
    });

    const rows: string[][] = [];
    // Header
    rows.push([
      "ID",
      "Tanggal",
      "Kanal",
      "Jumlah Item",
      "Total Qty",
      "Nama Customer",
      "Perusahaan",
      "Items",
      "Pesan",
    ]);

    for (const inq of inquiries) {
      let items: Array<{
        name?: string;
        type?: string;
        qty?: number;
        shortDescription?: string | null;
      }> = [];
      try {
        items = JSON.parse(inq.items);
      } catch {
        items = [];
      }

      const totalQty = items.reduce((sum, i) => sum + (i.qty || 0), 0);
      const itemsSummary = items
        .map((i) => `[${i.type === "service" ? "Jasa" : "Produk"}] ${i.name} (Qty: ${i.qty})`)
        .join(" | ");

      // Parse customer name/company from message (they may be embedded)
      let customerName = "";
      let company = "";
      const fromMatch = inq.message.match(/Dari:\s*(.+?)(?:\n|$)/);
      if (fromMatch) {
        const parts = fromMatch[1].split("—").map((s) => s.trim());
        customerName = parts[0] || "";
        company = parts[1] || "";
      }

      rows.push([
        inq.id,
        inq.createdAt.toISOString(),
        inq.channel,
        String(items.length),
        String(totalQty),
        customerName,
        company,
        itemsSummary,
        inq.message,
      ]);
    }

    const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n");

    // BOM for Excel UTF-8 compatibility
    const bom = "\uFEFF";
    const csvWithBom = bom + csv;

    const dateStr = new Date().toISOString().slice(0, 10);
    const filename = `inquiry-export-${dateStr}.csv`;

    return new NextResponse(csvWithBom, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    console.error("[CSV EXPORT ERROR]", e);
    return NextResponse.json(
      { ok: false, error: "Gagal mengekspor inquiry" },
      { status: 500 }
    );
  }
}
