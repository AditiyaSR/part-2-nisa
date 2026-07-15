import * as React from "react";
import Link from "next/link";
import { ArrowRight, Wrench } from "lucide-react";
import { EmptyState } from "@/components/public/empty-state";

/**
 * Custom 404 for /services/[slug] — server component.
 *
 * Triggered automatically when `notFound()` is called in the page (i.e.
 * the service slug does not exist or the service is inactive).
 */
export default function ServiceNotFound() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4 md:px-6">
        <EmptyState
          icon={Wrench}
          title="Layanan tidak ditemukan"
          description="Layanan yang Anda cari mungkin telah dinonaktifkan atau tidak tersedia. Silakan kembali ke daftar layanan."
          actionLabel="Kembali ke Layanan"
          actionHref="/services"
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
