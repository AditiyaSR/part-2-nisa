import {
  db,
  ok,
  unauthorized,
  handleError,
  requireAdmin,
} from "@/lib/api-helpers";

/**
 * GET /api/admin/stats/chart-data
 * Returns: monthly inquiry counts (last 6 months) + popular products from inquiries.
 */
export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    // ===== Monthly inquiry counts (last 6 months) =====
    const now = new Date();
    const months: { label: string; year: number; month: number; count: number }[] = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        label: d.toLocaleString("id-ID", { month: "short" }),
        year: d.getFullYear(),
        month: d.getMonth(),
        count: 0,
      });
    }

    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const inquiries = await db.inquiryLog.findMany({
      where: {
        createdAt: { gte: sixMonthsAgo },
      },
      select: {
        createdAt: true,
        items: true,
        message: true,
      },
    });

    // Group by month
    for (const inq of inquiries) {
      const inqMonth = inq.createdAt.getMonth();
      const inqYear = inq.createdAt.getFullYear();
      const match = months.find(
        (m) => m.month === inqMonth && m.year === inqYear
      );
      if (match) match.count++;
    }

    // This month's count and total
    const thisMonth = months[months.length - 1];
    const totalInquiries6m = months.reduce((a, b) => a + b.count, 0);
    const lastMonth = months[months.length - 2];
    const trend =
      lastMonth && lastMonth.count > 0
        ? Math.round(
            ((thisMonth.count - lastMonth.count) / lastMonth.count) * 100
          )
        : thisMonth.count > 0
          ? 100
          : 0;

    // ===== Popular products from inquiry items =====
    type CartItemLite = {
      name?: string;
      [key: string]: unknown;
    };

    const productCounts: Record<string, number> = {};
    for (const inq of inquiries) {
      try {
        const items = JSON.parse(inq.items) as CartItemLite[];
        if (Array.isArray(items)) {
          for (const item of items) {
            if (item.name) {
              productCounts[item.name] = (productCounts[item.name] || 0) + 1;
            }
          }
        }
      } catch {
        // Skip invalid JSON
      }
    }

    const popularProducts = Object.entries(productCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return ok({
      monthlyInquiries: months.map((m) => ({
        label: m.label,
        count: m.count,
      })),
      thisMonthCount: thisMonth.count,
      totalInquiries6m,
      trend,
      popularProducts,
    });
  } catch (e) {
    return handleError(e);
  }
}
