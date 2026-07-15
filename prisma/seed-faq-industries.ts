/**
 * Seed FAQ + Industries Served data for CV. DUTA ENGINEERING.
 * Run: bun prisma/seed-faq-industries.ts
 *
 * Idempotent — uses upsert by slug (industries) and by question+category (FAQ).
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding FAQ + Industries Served...");

  // ===== FAQs (8 items) =====
  const faqs = [
    {
      question:
        "Apakah CV. DUTA ENGINEERING melayani pembuatan mechanical seal sesuai sample?",
      answer:
        "Ya, kami melayani pembuatan mechanical seal equivalent sesuai sample atau drawing customer dengan material yang sesuai aplikasi.",
      category: "produk" as const,
      order: 10,
    },
    {
      question:
        "Brand mechanical seal apa saja yang dapat dibuat equivalent-nya?",
      answer:
        "Kami dapat membuat mechanical seal equivalent untuk berbagai brand industri. Hubungi kami dengan sample atau spesifikasi brand yang Anda butuhkan.",
      category: "produk" as const,
      order: 20,
    },
    {
      question: "Apakah tersedia mechanical seal Made in Japan?",
      answer:
        "Ya, kami menyediakan mechanical seal original Made in Japan untuk berbagai tipe pompa industri.",
      category: "produk" as const,
      order: 30,
    },
    {
      question: "Berapa lama waktu pengerjaan repair mechanical seal?",
      answer:
        "Waktu pengerjaan bergantung pada kondisi dan kompleksitas kerusakan. Setelah inspeksi, kami berikan estimasi waktu pengerjaan beserta penawaran biaya.",
      category: "layanan" as const,
      order: 10,
    },
    {
      question: "Apakah repair pump termasuk testing?",
      answer:
        "Ya, layanan repair pump kami mencakup testing performa setelah pengerjaan untuk memastikan pompa beroperasi sesuai standar.",
      category: "layanan" as const,
      order: 20,
    },
    {
      question: "Bagaimana cara melakukan inquiry produk?",
      answer:
        "Anda dapat menambahkan produk ke inquiry list, lalu kirim via WhatsApp. Tim kami akan menghubungi Anda terkait spesifikasi, harga, dan ketersediaan.",
      category: "inquiry" as const,
      order: 10,
    },
    {
      question:
        "Apakah melayani pembuatan spare part mesin selain impeller dan shaft?",
      answer:
        "Ya, kami melayani pembuatan dan repair spare part mesin-mesin industri. Kirimkan sample atau drawing untuk penawaran.",
      category: "produk" as const,
      order: 40,
    },
    {
      question: "Apakah ada garansi untuk hasil repair?",
      answer:
        "Garansi disesuaikan dengan jenis pekerjaan dan akan diinformasikan pada penawaran. Hubungi kami untuk diskusi lebih lanjut.",
      category: "layanan" as const,
      order: 30,
    },
  ];

  for (const f of faqs) {
    const existing = await prisma.faq.findFirst({
      where: { question: f.question, category: f.category },
    });
    if (existing) {
      await prisma.faq.update({
        where: { id: existing.id },
        data: {
          answer: f.answer,
          order: f.order,
          active: true,
        },
      });
    } else {
      await prisma.faq.create({
        data: {
          question: f.question,
          answer: f.answer,
          category: f.category,
          order: f.order,
          active: true,
        },
      });
    }
  }
  console.log(`✓ ${faqs.length} FAQs seeded`);

  // ===== Industries Served (6 items) =====
  const industries = [
    {
      name: "Manufaktur",
      slug: "manufaktur",
      description:
        "Supplier mechanical seal, pump, dan spare part mesin untuk lini produksi manufaktur.",
      icon: "Factory",
      order: 10,
    },
    {
      name: "Chemical",
      slug: "chemical",
      description:
        "Penyediaan mechanical seal tahan korosi dan material yang sesuai untuk industri kimia.",
      icon: "FlaskConical",
      order: 20,
    },
    {
      name: "Food & Beverage",
      slug: "food-beverage",
      description:
        "Mechanical seal dan pompa hygienic untuk industri makanan dan minuman.",
      icon: "UtensilsCrossed",
      order: 30,
    },
    {
      name: "Oil & Gas",
      slug: "oil-gas",
      description:
        "Mechanical seal dan spare part untuk aplikasi oil & gas dengan requirement ketat.",
      icon: "Fuel",
      order: 40,
    },
    {
      name: "Power Plant",
      slug: "power-plant",
      description:
        "Layanan repair dan supply komponen untuk pembangkit listrik dan utilitas.",
      icon: "Zap",
      order: 50,
    },
    {
      name: "Pulp & Paper",
      slug: "pulp-paper",
      description:
        "Mechanical seal, pump, dan repair spare part untuk industri pulp and paper.",
      icon: "FileText",
      order: 60,
    },
  ];

  for (const i of industries) {
    await prisma.industryServed.upsert({
      where: { slug: i.slug },
      update: {
        name: i.name,
        description: i.description,
        icon: i.icon,
        order: i.order,
        active: true,
      },
      create: {
        name: i.name,
        slug: i.slug,
        description: i.description,
        icon: i.icon,
        order: i.order,
        active: true,
      },
    });
  }
  console.log(`✓ ${industries.length} industries seeded`);

  console.log("🌱 Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
