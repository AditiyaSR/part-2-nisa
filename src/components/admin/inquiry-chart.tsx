"use client";

import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface MonthlyData {
  label: string;
  count: number;
}

interface ChartData {
  monthlyInquiries: MonthlyData[];
  thisMonthCount: number;
  totalInquiries6m: number;
  trend: number;
}

export function InquiryChart() {
  const [data, setData] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchChartData() {
      try {
        const res = await fetch("/api/admin/stats/chart-data");
        if (!res.ok) {
          console.warn("[InquiryChart] API returned", res.status);
          return;
        }
        const json = await res.json();
        if (json?.ok && json.data) {
          setData(json.data);
        } else {
          console.warn("[InquiryChart] Unexpected response:", json);
        }
      } catch (err) {
        console.warn("[InquiryChart] Fetch failed:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchChartData();
  }, []);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Statistik Inquiry</CardTitle>
          <CardDescription>Memuat data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-48 items-center justify-center">
            <div className="size-6 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-[var(--accent-amber)]" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Statistik Inquiry</CardTitle>
          <CardDescription>Gagal memuat data chart.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
            Data tidak tersedia
          </div>
        </CardContent>
      </Card>
    );
  }

  const maxCount = Math.max(...data.monthlyInquiries.map((m) => m.count), 1);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base">Statistik Inquiry</CardTitle>
            <CardDescription>6 bulan terakhir</CardDescription>
          </div>
          <div className="flex flex-col items-end gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-2xl font-bold tracking-tight">
                {data.thisMonthCount}
              </span>
              <span className="text-xs text-muted-foreground">bulan ini</span>
            </div>
            <div className="flex items-center gap-1">
              {data.trend > 0 ? (
                <TrendingUp className="size-3 text-emerald-500" />
              ) : data.trend < 0 ? (
                <TrendingDown className="size-3 text-red-500" />
              ) : (
                <Minus className="size-3 text-muted-foreground" />
              )}
              <span
                className={`text-xs font-medium ${
                  data.trend > 0
                    ? "text-emerald-500"
                    : data.trend < 0
                      ? "text-red-500"
                      : "text-muted-foreground"
                }`}
              >
                {data.trend > 0 ? "+" : ""}
                {data.trend}% dari bulan lalu
              </span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Bar chart */}
        <div className="flex h-48 items-end gap-3">
          {data.monthlyInquiries.map((month, idx) => {
            const height = maxCount > 0 ? (month.count / maxCount) * 100 : 0;
            const isCurrentMonth = idx === data.monthlyInquiries.length - 1;
            return (
              <div
                key={month.label}
                className="flex flex-1 flex-col items-center gap-2"
              >
                <span className="text-xs font-semibold tabular-nums text-foreground">
                  {month.count}
                </span>
                <div className="relative w-full" style={{ height: "140px" }}>
                  <div
                    className={`absolute bottom-0 w-full rounded-t-md transition-all ${
                      isCurrentMonth
                        ? "bg-[var(--accent-amber)]"
                        : "bg-muted-foreground/20"
                    }`}
                    style={{ height: `${Math.max(height, 2)}%` }}
                  />
                </div>
                <span className="text-[10px] font-medium uppercase text-muted-foreground">
                  {month.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          <span className="text-xs text-muted-foreground">
            Total 6 bulan terakhir
          </span>
          <span className="text-sm font-semibold tabular-nums">
            {data.totalInquiries6m} inquiry
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
