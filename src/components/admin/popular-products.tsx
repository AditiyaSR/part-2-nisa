"use client";

import { useEffect, useState } from "react";
import { Package } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PopularProduct {
  name: string;
  count: number;
}

interface PopularProductsData {
  popularProducts: PopularProduct[];
}

export function PopularProducts() {
  const [products, setProducts] = useState<PopularProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/admin/stats/chart-data");
        if (!res.ok) {
          console.warn("[PopularProducts] API returned", res.status);
          return;
        }
        const json = await res.json();
        if (json?.ok && json.data?.popularProducts) {
          setProducts(json.data.popularProducts);
        } else {
          console.warn("[PopularProducts] Unexpected response:", json);
        }
      } catch (err) {
        console.warn("[PopularProducts] Fetch failed:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Produk Terpopuler</CardTitle>
        <CardDescription>
          Berdasarkan jumlah inquiry 6 bulan terakhir
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="size-6 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-[var(--accent-amber)]" />
          </div>
        ) : products.length === 0 ? (
          <div className="flex h-32 flex-col items-center justify-center gap-2 text-muted-foreground">
            <Package className="size-8 opacity-40" strokeWidth={1.5} />
            <p className="text-xs">Belum ada data inquiry</p>
          </div>
        ) : (
          <ol className="flex flex-col gap-2">
            {products.map((product, idx) => (
              <li
                key={product.name}
                className="flex items-center gap-3 rounded-md border border-border bg-muted/30 px-3 py-2"
              >
                <span
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    idx === 0
                      ? "bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)]"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="flex-1 truncate text-sm font-medium text-foreground">
                  {product.name}
                </span>
                <Badge variant="secondary" className="tabular-nums">
                  {product.count}x
                </Badge>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
