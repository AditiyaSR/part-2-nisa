import * as React from "react";
import Link from "next/link";
import { ArrowRight, PackageOpen } from "lucide-react";
import { EmptyState } from "@/components/public/empty-state";

/**
 * Custom 404 for /products/[slug] — server component.
 *
 * Triggered automatically when `notFound()` is called in the page (i.e.
 * the product slug does not exist or the product is inactive).
 */
export default function ProductNotFound() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4 md:px-6">
        <EmptyState
          icon={PackageOpen}
          title="Produk tidak ditemukan"
          description="Produk yang Anda cari mungkin telah dinonaktifkan atau tidak tersedia. Silakan kembali ke katalog produk."
          actionLabel="Kembali ke Produk"
          actionHref="/products"
        />

        <div className="mt-8 flex justify-center">
          <Link href="/" className="btn-outline-industrial">
            Ke Beranda
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
