/**
 * Seed script for Testimonial data.
 * Run with: bunx tsx prisma/seed-testimonials.ts
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const testimonials = [
  {
    name: "Budi Santoso",
    company: "PT Kimia Sentosa",
    position: "Plant Manager",
    content:
      "Kami sudah menggunakan mechanical seal dari CV. DUTA ENGINEERING selama lebih dari 5 tahun. Kualitas produk sangat konsisten dan setara dengan merek Jepang yang kami gunakan sebelumnya. Downtime mesin berkurang signifikan setelah beralih ke produk mereka.",
    rating: 5,
    active: true,
    order: 1,
  },
  {
    name: "Agus Wibowo",
    company: "PT Sari Murni Food Industry",
    position: "Maintenance Supervisor",
    content:
      "Layanan repair pump dari DUTA ENGINEERING sangat profesional. Tim teknisi mereka cepat merespon dan hasil perbaikan selalu memuaskan. Pump kami kembali beroperasi dengan performa optimal dalam waktu singkat. Sangat direkomendasikan untuk industri food & beverage.",
    rating: 5,
    active: true,
    order: 2,
  },
  {
    name: "Rina Hartati",
    company: "PT Energi Minas Perkasa",
    position: "Procurement Manager",
    content:
      "Keandalan pengiriman dan konsistensi kualitas adalah alasan utama kami mempercayakan kebutuhan spare part industri kepada CV. DUTA ENGINEERING. Harga kompetitif dengan kualitas yang tidak diragukan. Mereka memahami kebutuhan industri oil & gas yang tidak bisa kompromi dengan kualitas.",
    rating: 5,
    active: true,
    order: 3,
  },
  {
    name: "Dwi Prasetyo",
    company: "PT Manufaktur Nusantara",
    position: "Engineering Director",
    content:
      "Kami sangat terbantu dengan kemampuan DUTA ENGINEERING dalam membuat custom spare part sesuai spesifikasi yang kami berikan. Proses pengerjaan transparan, dari konsultasi hingga pengiriman. Produk yang dihasilkan presisi dan tahan lama, cocok untuk operasi manufaktur kami yang berjalan 24 jam.",
    rating: 4,
    active: true,
    order: 4,
  },
];

async function main() {
  console.log("Seeding testimonials...");

  for (const t of testimonials) {
    await prisma.testimonial.upsert({
      where: { id: `seed-testi-${t.order}` },
      update: t,
      create: { id: `seed-testi-${t.order}`, ...t },
    });
    console.log(`  ✓ ${t.name} — ${t.company}`);
  }

  console.log(`\nSeeded ${testimonials.length} testimonials.`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
