import {
  db,
  ok,
  unauthorized,
  handleError,
  requireAdmin,
} from "@/lib/api-helpers";

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const [
      productCount,
      serviceCount,
      categoryCount,
      productCategoryCount,
      serviceCategoryCount,
      inquiryCount30d,
      recentInquiries,
    ] = await Promise.all([
      db.product.count(),
      db.service.count(),
      db.category.count(),
      db.category.count({ where: { type: "product" } }),
      db.category.count({ where: { type: "service" } }),
      db.inquiryLog.count({
        where: {
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
      }),
      db.inquiryLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

    const recent = recentInquiries.map((r) => ({
      id: r.id,
      items: (() => {
        try {
          const parsed = JSON.parse(r.items);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      })(),
      message: r.message,
      channel: r.channel,
      createdAt: r.createdAt.toISOString(),
    }));

    return ok({
      counts: {
        products: productCount,
        services: serviceCount,
        categories: categoryCount,
        productCategories: productCategoryCount,
        serviceCategories: serviceCategoryCount,
        inquiryCount: inquiryCount30d,
      },
      recentInquiries: recent,
    });
  } catch (e) {
    return handleError(e);
  }
}
