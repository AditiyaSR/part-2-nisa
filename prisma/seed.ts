/**
 * Seed data for CV. DUTA ENGINEERING.
 * Hanya berisi data yang diberikan di brief proyek — tidak mengarang
 * sertifikasi, klien, omzet, atau spesifikasi teknis yang tidak ada.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding CV. DUTA ENGINEERING database...");

  // ===== Admin user =====
  const adminEmail = process.env.ADMIN_EMAIL || "admin@dutaengineering.local";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin12345";
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Administrator",
      passwordHash,
      role: "admin",
    },
  });
  console.log(`✓ Admin user: ${adminEmail} / (password from env or default)`);

  // ===== Categories (produk) =====
  const productCategories = [
    {
      name: "Mechanical Seal",
      slug: "mechanical-seal",
      type: "product" as const,
      description: "Berbagai jenis mechanical seal untuk pompa industri: single spring, multi spring, wave spring, metal bellow, cartridge, dan equivalent.",
      icon: "CircleDot",
      order: 10,
    },
    {
      name: "Industrial Pump",
      slug: "industrial-pump",
      type: "product" as const,
      description: "Industrial pump, gear motor, mono pump, dan dosing pump untuk kebutuhan industri.",
      icon: "Fan",
      order: 20,
    },
    {
      name: "Spare Part Mesin Industri",
      slug: "spare-part-mesin-industri",
      type: "product" as const,
      description: "Pembuatan impeller, shaft/as, serta pembuatan dan repair spare part mesin-mesin industri.",
      icon: "Cog",
      order: 30,
    },
    {
      name: "Welding Alloys",
      slug: "welding-alloys",
      type: "product" as const,
      description: "Welding alloys untuk kebutuhan repair dan maintenance komponen mesin industri.",
      icon: "Flame",
      order: 40,
    },
  ];

  const productCategoryMap: Record<string, string> = {};
  for (const c of productCategories) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
    productCategoryMap[c.slug] = row.id;
  }
  console.log("✓ Product categories seeded");

  // ===== Categories (service) =====
  const serviceCategories = [
    {
      name: "Repair & Maintenance",
      slug: "repair-maintenance",
      type: "service" as const,
      description: "Repair mechanical seal, lapping, repair pump, overhaul pump, dan repair spare part mesin industri.",
      icon: "Wrench",
      order: 10,
    },
    {
      name: "Pembuatan (Manufacturing)",
      slug: "pembuatan-manufacturing",
      type: "service" as const,
      description: "Pembuatan mechanical seal equivalent, sesuai design customer, impeller, shaft, dan spare part mesin.",
      icon: "Hammer",
      order: 20,
    },
  ];

  const serviceCategoryMap: Record<string, string> = {};
  for (const c of serviceCategories) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
    serviceCategoryMap[c.slug] = row.id;
  }
  console.log("✓ Service categories seeded");

  // ===== Products (semua dari brief) =====
  const products = [
    // Mechanical Seal
    {
      name: "Mechanical Seal Made in Japan",
      slug: "mechanical-seal-made-in-japan",
      shortDescription: "Mechanical seal original Made in Japan untuk kebutuhan pompa industri.",
      description: "Mechanical seal original Made in Japan untuk berbagai tipe pompa industri. Tersedia untuk kebutuhan aplikasi umum hingga aplikasi dengan requirement ketat.",
      categoryId: productCategoryMap["mechanical-seal"],
      featured: true,
      order: 10,
      brandEquivalent: "Bersedia memberikan referensi sesuai kebutuhan",
      specs: [
        { label: "Origin", value: "Made in Japan" },
        { label: "Kategori", value: "Mechanical Seal" },
        { label: "Aplikasi", value: "Pompa industri" },
      ],
    },
    {
      name: "Single Spring Mechanical Seal",
      slug: "single-spring-mechanical-seal",
      shortDescription: "Mechanical seal tipe single spring untuk pompa industri standar.",
      description: "Single spring mechanical seal merupakan tipe mechanical seal yang umum digunakan pada pompa industri dengan kondisi operasi standar. Konstruksi robust dan mudah dalam instalasi.",
      categoryId: productCategoryMap["mechanical-seal"],
      featured: true,
      order: 20,
      specs: [
        { label: "Tipe", value: "Single Spring" },
        { label: "Kategori", value: "Mechanical Seal" },
      ],
    },
    {
      name: "Multi Spring Mechanical Seal",
      slug: "multi-spring-mechanical-seal",
      shortDescription: "Mechanical seal tipe multi spring untuk beban operasi yang lebih tinggi.",
      description: "Multi spring mechanical seal menggunakan beberapa pegas yang terdistribusi, memberikan tekanan yang lebih merata pada face seal. Cocok untuk aplikasi dengan beban operasi lebih tinggi.",
      categoryId: productCategoryMap["mechanical-seal"],
      featured: false,
      order: 30,
      specs: [
        { label: "Tipe", value: "Multi Spring" },
        { label: "Kategori", value: "Mechanical Seal" },
      ],
    },
    {
      name: "Wave Spring Mechanical Seal",
      slug: "wave-spring-mechanical-seal",
      shortDescription: "Wave spring mechanical seal untuk ruang instalasi yang terbatas.",
      description: "Wave spring mechanical seal menggunakan pegas gelombang (wave spring) yang compact, cocok untuk instalasi dengan ruang yang terbatas namun tetap memerlukan tekanan pegas yang konsisten.",
      categoryId: productCategoryMap["mechanical-seal"],
      featured: false,
      order: 40,
      specs: [
        { label: "Tipe", value: "Wave Spring" },
        { label: "Kategori", value: "Mechanical Seal" },
      ],
    },
    {
      name: "Metal Bellow Mechanical Seal",
      slug: "metal-bellow-mechanical-seal",
      shortDescription: "Metal bellow mechanical seal untuk aplikasi suhu tinggi.",
      description: "Metal bellow mechanical seal menggunakan konstruksi metal bellow tanpa elastomer pada bagian dinamis, cocok untuk aplikasi suhu tinggi dan media yang menantang.",
      categoryId: productCategoryMap["mechanical-seal"],
      featured: false,
      order: 50,
      specs: [
        { label: "Tipe", value: "Metal Bellow" },
        { label: "Kategori", value: "Mechanical Seal" },
      ],
    },
    {
      name: "Cartridge Seal",
      slug: "cartridge-seal",
      shortDescription: "Cartridge seal sebagai unit pre-assembled untuk instalasi cepat.",
      description: "Cartridge seal merupakan unit mechanical seal yang sudah pre-assembled dalam satu kartrid, memudahkan instalasi dan mengurangi risiko kesalahan pemasangan. Tersedia untuk berbagai ukuran shaft.",
      categoryId: productCategoryMap["mechanical-seal"],
      featured: true,
      order: 60,
      specs: [
        { label: "Tipe", value: "Cartridge" },
        { label: "Kategori", value: "Mechanical Seal" },
      ],
    },
    {
      name: "Pembuatan Mechanical Seal Equivalent",
      slug: "pembuatan-mechanical-seal-equivalent",
      shortDescription: "Pembuatan mechanical seal equivalent untuk berbagai brand industri.",
      description: "Layanan pembuatan mechanical seal equivalent untuk berbagai brand industri. Dapat disesuaikan dengan spesifikasi dan dimensi sesuai sample atau drawing customer.",
      categoryId: productCategoryMap["mechanical-seal"],
      featured: false,
      order: 70,
      brandEquivalent: "Berbagai brand industri (sesuai sample/drawing)",
      specs: [
        { label: "Tipe Layanan", value: "Pembuatan Equivalent" },
        { label: "Kategori", value: "Mechanical Seal" },
      ],
    },
    // Industrial Pump
    {
      name: "Industrial Pump",
      slug: "industrial-pump",
      shortDescription: "Industrial pump untuk berbagai aplikasi proses industri.",
      description: "Industrial pump untuk berbagai aplikasi proses industri. Tersedia berbagai tipe sesuai kebutuhan aplikasi.",
      categoryId: productCategoryMap["industrial-pump"],
      featured: true,
      order: 10,
      specs: [
        { label: "Kategori", value: "Industrial Pump" },
      ],
    },
    {
      name: "Gear Motor",
      slug: "gear-motor",
      shortDescription: "Gear motor untuk aplikasi power transmission industri.",
      description: "Gear motor untuk berbagai kebutuhan power transmission pada instalasi industri. Tersedia berbagai rasio dan kapasitas sesuai kebutuhan.",
      categoryId: productCategoryMap["industrial-pump"],
      featured: false,
      order: 20,
      specs: [
        { label: "Kategori", value: "Gear Motor" },
      ],
    },
    {
      name: "Mono Pump",
      slug: "mono-pump",
      shortDescription: "Mono pump (progressive cavity) untuk fluida kental dan padatan.",
      description: "Mono pump atau progressive cavity pump cocok untuk memompa fluida kental maupun fluida yang mengandung padatan. Tersedia berbagai ukuran sesuai kapasitas yang dibutuhkan.",
      categoryId: productCategoryMap["industrial-pump"],
      featured: false,
      order: 30,
      specs: [
        { label: "Tipe", value: "Mono Pump (Progressive Cavity)" },
      ],
    },
    {
      name: "Dosing Pump",
      slug: "dosing-pump",
      shortDescription: "Dosing pump untuk dosing chemical dengan akurasi tinggi.",
      description: "Dosing pump untuk aplikasi dosing chemical dengan akurasi tinggi. Cocok untuk proses yang membutuhkan kontrol dosing yang presisi.",
      categoryId: productCategoryMap["industrial-pump"],
      featured: false,
      order: 40,
      specs: [
        { label: "Tipe", value: "Dosing Pump" },
      ],
    },
    // Spare Part
    {
      name: "Pembuatan Impeller",
      slug: "pembuatan-impeller",
      shortDescription: "Pembuatan impeller sesuai dimensi dan material yang dibutuhkan.",
      description: "Layanan pembuatan impeller pompa sesuai dengan dimensi, tipe, dan material yang dibutuhkan customer. Dapat menyesuaikan sample atau drawing.",
      categoryId: productCategoryMap["spare-part-mesin-industri"],
      featured: true,
      order: 10,
      specs: [
        { label: "Tipe Layanan", value: "Pembuatan" },
        { label: "Kategori", value: "Spare Part" },
      ],
    },
    {
      name: "Pembuatan Shaft / As",
      slug: "pembuatan-shaft-as",
      shortDescription: "Pembuatan shaft/as pompa dan mesin industri.",
      description: "Pembuatan shaft/as untuk pompa dan mesin industri dengan toleransi sesuai drawing. Material dapat disesuaikan dengan requirement aplikasi.",
      categoryId: productCategoryMap["spare-part-mesin-industri"],
      featured: false,
      order: 20,
      specs: [
        { label: "Tipe Layanan", value: "Pembuatan" },
        { label: "Kategori", value: "Shaft / As" },
      ],
    },
    {
      name: "Pembuatan & Repair Spare Part Mesin Industri",
      slug: "pembuatan-repair-spare-part-mesin-industri",
      shortDescription: "Pembuatan dan repair spare part mesin-mesin industri.",
      description: "Layanan pembuatan dan repair spare part mesin-mesin industri. Menerima berbagai jenis spare part sesuai sample atau drawing customer.",
      categoryId: productCategoryMap["spare-part-mesin-industri"],
      featured: false,
      order: 30,
      specs: [
        { label: "Tipe Layanan", value: "Pembuatan & Repair" },
      ],
    },
    // Welding Alloys
    {
      name: "Welding Alloys untuk Repair & Maintenance",
      slug: "welding-alloys-repair-maintenance",
      shortDescription: "Welding alloys untuk kebutuhan repair dan maintenance.",
      description: "Welding alloys untuk kebutuhan repair dan maintenance komponen mesin industri, termasuk hardfacing dan build-up pada komponen yang mengalami keausan.",
      categoryId: productCategoryMap["welding-alloys"],
      featured: false,
      order: 10,
      specs: [
        { label: "Kategori", value: "Welding Alloys" },
        { label: "Aplikasi", value: "Repair & Maintenance" },
      ],
    },
  ];

  for (const p of products) {
    const specsJson = p.specs ? JSON.stringify(p.specs) : null;
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name,
        slug: p.slug,
        shortDescription: p.shortDescription,
        description: p.description,
        categoryId: p.categoryId,
        featured: p.featured,
        order: p.order,
        active: true,
        specs: specsJson,
        brandEquivalent: p.brandEquivalent || null,
      },
    });
  }
  console.log(`✓ ${products.length} products seeded`);

  // ===== Services =====
  const services = [
    {
      name: "Repair Mechanical Seal",
      slug: "repair-mechanical-seal",
      shortDescription: "Layanan repair mechanical seal untuk memperpanjang umur pakai.",
      description: "Layanan repair mechanical seal untuk memperpanjang umur pakai dan mengurangi kebutuhan penggantian unit baru. Dilakukan oleh teknisi berpengalaman.",
      categoryId: serviceCategoryMap["repair-maintenance"],
      featured: true,
      order: 10,
      processSteps: [
        { title: "Inspeksi", description: "Pemeriksaan kondisi mechanical seal dan identifikasi kerusakan." },
        { title: "Penawaran", description: "Penawaran biaya repair disertai estimasi waktu pengerjaan." },
        { title: "Pengerjaan", description: "Repair mechanical seal sesuai standar engineering." },
        { title: "QC & Lapping", description: "Quality control dan lapping face seal untuk kepresisian." },
      ],
    },
    {
      name: "Lapping Mechanical Seal",
      slug: "lapping-mechanical-seal",
      shortDescription: "Lapping face mechanical seal untuk mencapai kepresisian sealing.",
      description: "Lapping face mechanical seal untuk mencapai kepresisian permukaan yang dibutuhkan agar sealing optimal. Penting untuk performa mechanical seal.",
      categoryId: serviceCategoryMap["repair-maintenance"],
      featured: false,
      order: 20,
      processSteps: [
        { title: "Penerimaan", description: "Penerimaan komponen mechanical seal yang akan dilapping." },
        { title: "Lapping", description: "Proses lapping dengan teknik dan media abrasif yang sesuai." },
        { title: "Inspeksi", description: "Inspeksi kepresisian permukaan face seal." },
      ],
    },
    {
      name: "Repair Pump",
      slug: "repair-pump",
      shortDescription: "Layanan repair pompa industri berbagai tipe.",
      description: "Layanan repair pompa industri berbagai tipe. Meliputi inspection, diagnosis, penggantian spare part, dan testing performa.",
      categoryId: serviceCategoryMap["repair-maintenance"],
      featured: true,
      order: 30,
      processSteps: [
        { title: "Inspeksi & Diagnosis", description: "Identifikasi penyebab penurunan performa atau kerusakan." },
        { title: "Penawaran", description: "Penawaran biaya repair dan spare part yang dibutuhkan." },
        { title: "Pengerjaan", description: "Repair pompa sesuai standar engineering." },
        { title: "Testing", description: "Testing performa pompa setelah repair." },
      ],
    },
    {
      name: "Overhaul Pump",
      slug: "overhaul-pump",
      shortDescription: "Layanan overhaul pompa industri secara menyeluruh.",
      description: "Layanan overhaul pompa industri secara menyeluruh, meliputi pembongkaran, inspection, penggantian komponen yang aus, reassembly, dan testing.",
      categoryId: serviceCategoryMap["repair-maintenance"],
      featured: false,
      order: 40,
      processSteps: [
        { title: "Pembongkaran", description: "Pembongkaran pompa untuk inspection menyeluruh." },
        { title: "Inspeksi Komponen", description: "Inspeksi seluruh komponen: impeller, shaft, bearing, seal, casing." },
        { title: "Penggantian", description: "Penggantian komponen yang aus atau tidak layak pakai." },
        { title: "Reassembly & Testing", description: "Perakitan kembali dan testing performa." },
      ],
    },
    {
      name: "Pembuatan Mechanical Seal Equivalent",
      slug: "pembuatan-mechanical-seal-equivalent-service",
      shortDescription: "Pembuatan mechanical seal equivalent untuk berbagai brand.",
      description: "Layanan pembuatan mechanical seal equivalent untuk berbagai brand industri. Dapat menyesuaikan sample atau drawing customer dengan material yang sesuai.",
      categoryId: serviceCategoryMap["pembuatan-manufacturing"],
      featured: true,
      order: 10,
      processSteps: [
        { title: "Study Sample/Drawing", description: "Studi sample atau drawing dari customer." },
        { title: "Material Selection", description: "Pemilihan material yang sesuai dengan aplikasi." },
        { title: "Manufacturing", description: "Pembuatan mechanical seal dengan toleransi yang tepat." },
        { title: "QC", description: "Quality control dan lapping face seal." },
      ],
    },
    {
      name: "Pembuatan Mechanical Seal Sesuai Design Customer",
      slug: "pembuatan-mechanical-seal-sesuai-design-customer",
      shortDescription: "Pembuatan mechanical seal custom sesuai design customer.",
      description: "Layanan pembuatan mechanical seal custom sesuai design dari customer untuk aplikasi khusus yang tidak ter-cover oleh standar pabrik.",
      categoryId: serviceCategoryMap["pembuatan-manufacturing"],
      featured: false,
      order: 20,
      processSteps: [
        { title: "Review Design", description: "Review design dan requirement dari customer." },
        { title: "Engineering", description: "Engineering review untuk feasibility dan material." },
        { title: "Manufacturing", description: "Pembuatan custom sesuai design." },
        { title: "QC & Delivery", description: "Quality control dan pengiriman." },
      ],
    },
  ];

  for (const s of services) {
    const stepsJson = s.processSteps ? JSON.stringify(s.processSteps) : null;
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: {},
      create: {
        name: s.name,
        slug: s.slug,
        shortDescription: s.shortDescription,
        description: s.description,
        categoryId: s.categoryId,
        featured: s.featured,
        order: s.order,
        active: true,
        processSteps: stepsJson,
      },
    });
  }
  console.log(`✓ ${services.length} services seeded`);

  // ===== Company Profile =====
  await prisma.companyProfile.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      name: "CV. DUTA ENGINEERING",
      tagline: "General Supplier and Contractor",
      about:
        "CV. DUTA ENGINEERING adalah perusahaan yang bergerak di bidang supplier, perdagangan, pembuatan, repair, dan maintenance komponen serta mesin industri. Perusahaan telah menjalin kerja sama dengan berbagai perusahaan sejak tahun 2003. \n\nBidang usaha meliputi Mechanical Seal (Made in Japan, single spring, multi spring, wave spring, metal bellow, cartridge), pembuatan mechanical seal equivalent, Industrial Pump, Gear Motor, Mono Pump, Dosing Pump, Repair Mechanical Seal, Lapping Mechanical Seal, Repair Pump, Overhaul Pump, pembuatan impeller dan shaft, pembuatan dan repair spare part mesin-mesin industri, serta Welding Alloys untuk kebutuhan repair dan maintenance.",
      vision:
        "Menjadi mitra terpercaya bagi perusahaan industri dalam penyediaan komponen, mesin, dan layanan repair & maintenance dengan kualitas engineering yang konsisten.",
      mission:
        "Menyediakan komponen dan layanan mechanical seal, pump, serta spare part mesin industri sesuai kebutuhan customer.\nMenjalankan repair dan maintenance dengan standar engineering yang baik.\nMembangun kerja sama jangka panjang dengan perusahaan industri sejak tahun 2003.",
      establishedYear: 2003,
      address: "Indonesia",
      phone: "",
      whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6281234567890",
      email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@dutaengineering.example",
      workingHours: "Senin – Jumat, 08.00 – 17.00 WIB",
      mapEmbedUrl: "",
    },
  });
  console.log("✓ Company profile seeded");

  // ===== Hero =====
  await prisma.heroSection.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      headline: "Mechanical Seal, Industrial Pump & Spare Part Mesin Industri",
      subheadline:
        "CV. DUTA ENGINEERING — General Supplier and Contractor. Menyediakan mechanical seal (Made in Japan), pembuatan equivalent, industrial pump, repair & overhaul pump, serta pembuatan spare part mesin industri sejak tahun 2003.",
      primaryCtaText: "Lihat Katalog Produk",
      primaryCtaHref: "/products",
      secondaryCtaText: "Konsultasi via WhatsApp",
      secondaryCtaHref: "/contact",
      badgeText: "Berkarya di industri sejak 2003",
    },
  });
  console.log("✓ Hero section seeded");

  // ===== Site Settings =====
  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      siteName: "CV. DUTA ENGINEERING",
      logoText: "DUTA ENGINEERING",
      whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6281234567890",
      email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@dutaengineering.example",
      address: "Indonesia",
      metaTitle: "CV. DUTA ENGINEERING — Mechanical Seal, Pump & Industrial Machinery Supplier",
      metaDescription:
        "CV. DUTA ENGINEERING — supplier, perdagangan, pembuatan, repair, dan maintenance komponen serta mesin industri sejak 2003. Mechanical Seal Made in Japan, Industrial Pump, Repair & Overhaul, Spare Part Mesin Industri.",
      metaKeywords:
        "mechanical seal, mechanical seal made in japan, cartridge seal, repair mechanical seal, lapping mechanical seal, industrial pump, gear motor, mono pump, dosing pump, repair pump, overhaul pump, impeller, shaft, spare part mesin industri, welding alloys, CV Duta Engineering",
      ogImage: "",
    },
  });
  console.log("✓ Site settings seeded");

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
