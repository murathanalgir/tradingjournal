"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { format } from "date-fns";
import { tr, enUS } from "date-fns/locale";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslations, useLocale } from "next-intl";

// Veri Tipi
type TradeData = {
  pnl: number | null;
  created_at: string;
  status: "OPEN" | "CLOSED";
};

// Grafik Verisi Tipleri
type ChartData = {
  date: string;
  totalPnl: number;
};

export function ChartsSection({ 
  refreshTrigger,
  selectedAccountId
}: { 
  refreshTrigger: number;
  selectedAccountId: string;
}) {
  const t = useTranslations("ChartsSection");
  const locale = useLocale();
  const dateLocale = locale === "tr" ? tr : enUS;

  const [lineData, setLineData] = useState<ChartData[]>([]);
  const [winLossData, setWinLossData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (selectedAccountId) {
      calculateChartData();
    }
  }, [refreshTrigger, selectedAccountId]);

  const calculateChartData = async () => {
    // Sadece KAPALI işlemleri çekiyoruz, çünkü açık işlemin PnL'i kesinleşmemiştir.
    const { data } = await supabase
      .from("trades")
      .select("pnl, created_at, status")
      .eq("status", "CLOSED")
      .eq("account_id", selectedAccountId) // HESAP FİLTRESİ
      .order("created_at", { ascending: true }); // Eskiden yeniye sırala ki çizgi doğru gitsin

    if (!data || data.length === 0) {
      setLineData([]); // Veri yoksa temize çek
      setWinLossData([]);
      setLoading(false);
      return;
    }

    // 1. Çizgi Grafik İçin Veri Hazırlığı (Kümülatif Toplam)
    let runningTotal = 0;
    const trades = data as unknown as TradeData[];
    const processedLineData = trades.map((trade) => {
      runningTotal += trade.pnl || 0;
      return {
        date: format(new Date(trade.created_at), "dd MMM", { locale: dateLocale }),
        totalPnl: runningTotal, // O tarihteki toplam bakiye değişimi
      };
    });

    // 2. Pasta Grafik İçin Veri Hazırlığı (Win/Loss)
    const wins = trades.filter((t) => (t.pnl || 0) > 0).length;
    const losses = trades.filter((t) => (t.pnl || 0) <= 0).length;

    const processedPieData = [
      { name: t("win"), value: wins },
      { name: t("loss"), value: losses },
    ];

    setLineData(processedLineData);
    setWinLossData(processedPieData);
    setLoading(false);
  };

  const COLORS = ["#22c55e", "#ef4444"]; // Yeşil ve Kırmızı

  if (loading) return <div>{t("loading")}</div>;
  if (lineData.length === 0) return null; // Veri yoksa gösterme

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
      
      {/* 1. KÜMÜLATİF PNL GRAFİĞİ (SOL TARAFTA GENİŞ ALAN) */}
      <Card className="col-span-4">
        <CardHeader>
          <CardTitle>{t("equityCurve")}</CardTitle>
        </CardHeader>
        <CardContent className="pl-2">
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis 
                  dataKey="date" 
                  stroke="#888888" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1f2937", border: "none", color: "#fff" }}
                  formatter={(value: any) => [`$${Number(value).toFixed(2)}`, t("totalPnl")]}
                />
                <Line
                  type="monotone"
                  dataKey="totalPnl"
                  stroke="#2563eb" // Mavi çizgi
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* 2. WIN / LOSS PASTA GRAFİĞİ (SAĞ TARAFTA) */}
      <Card className="col-span-3">
        <CardHeader>
          <CardTitle>{t("winRate")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={winLossData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60} // Ortası delik (Donut Chart)
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {winLossData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}