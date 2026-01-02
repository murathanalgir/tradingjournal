"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { UserNav } from "@/components/user-nav";
import { LanguageSwitcher } from "@/components/language-switcher";
import { BarChart3, TrendingUp, TrendingDown, Activity } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";

type AnalyticsData = {
  tagStats: { tag: string; pnl: number; count: number }[];
  pairStats: { pair: string; pnl: number }[];
  directionStats: { name: string; value: number }[];
};

export default function AnalyticsPage() {
  const t = useTranslations("Dashboard"); // Reusing Dashboard translations for common terms
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    calculateAnalytics();
  }, []);

  const calculateAnalytics = async () => {
    // Sadece KAPALI işlemleri çekiyoruz
    const { data } = await supabase
      .from("trades")
      .select("*")
      .eq("status", "CLOSED");

    if (!data) {
      setLoading(false);
      return;
    }

    const trades = data as any[];

    // 1. ETİKET ANALİZİ (TAGS)
    const tagMap: Record<string, { pnl: number; count: number }> = {};
    
    trades.forEach((trade) => {
      const tags = trade.tags || []; 
      tags.forEach((tag: string) => {
        if (!tagMap[tag]) tagMap[tag] = { pnl: 0, count: 0 };
        tagMap[tag].pnl += trade.pnl || 0;
        tagMap[tag].count += 1;
      });
    });

    // Objeyi diziye çevir ve sırala
    const tagStats = Object.entries(tagMap)
      .map(([tag, val]) => ({ tag, ...val }))
      .sort((a, b) => b.pnl - a.pnl);

    // 2. PARİTE ANALİZİ (PAIRS)
    const pairMap: Record<string, number> = {};
    trades.forEach((trade) => {
      if (!pairMap[trade.pair]) pairMap[trade.pair] = 0;
      pairMap[trade.pair] += trade.pnl || 0;
    });

    const pairStats = Object.entries(pairMap)
      .map(([pair, pnl]) => ({ pair, pnl }))
      .sort((a, b) => b.pnl - a.pnl)
      .slice(0, 5);

    // 3. YÖN ANALİZİ (LONG vs SHORT)
    let longPnl = 0;
    let shortPnl = 0;
    trades.forEach((t) => {
       if(t.direction === "LONG") longPnl += t.pnl || 0;
       else shortPnl += t.pnl || 0;
    });

    const directionStats = [
      { name: "Long PnL", value: longPnl },
      { name: "Short PnL", value: shortPnl },
    ];

    setData({ tagStats, pairStats, directionStats });
    setLoading(false);
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-900/50">
      {/* HEADER */}
      <header className="sticky top-0 z-30 flex h-16 items-center border-b bg-white px-6 shadow-sm dark:bg-gray-950 dark:border-gray-800">
        <div className="flex items-center gap-2 font-bold text-xl mr-auto">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <BarChart3 className="w-5 h-5" />
          </div>
          <span className="hidden md:inline-block">TradeJournal</span>
        </div>
        
        {/* Navigasyon Linkleri */}
        <nav className="hidden md:flex items-center gap-6 mx-6">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            {t("title")}
          </Link>
          <Link
            href="/analytics"
            className="text-sm font-medium transition-colors hover:text-primary"
          >
            {t("analytics")}
          </Link>
          <Link
            href="/strategies"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            {t("strategies")}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <UserNav />
        </div>
      </header>

      <div className="container mx-auto p-8 space-y-8">
        <h1 className="text-3xl font-bold">{t("analytics")}</h1>

        <div className="grid gap-4 md:grid-cols-2">
          
          {/* 1. ETİKET PERFORMANSI (Bar Chart) */}
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-500"/> 
                Tag Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              {data?.tagStats && data.tagStats.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.tagStats}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="tag" />
                    <YAxis tickFormatter={(val) => `$${val}`} />
                    <Tooltip 
                      formatter={(value: any) => [`$${Number(value).toFixed(2)}`, "PnL"]}
                      cursor={{fill: 'transparent'}}
                    />
                    <Legend />
                    <Bar dataKey="pnl" name="Net PnL">
                      {data.tagStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? "#22c55e" : "#ef4444"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400">
                  No data.
                </div>
              )}
            </CardContent>
          </Card>

          {/* 2. EN İYİ PARİTELER (Bar Chart Yatay) */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500"/>
                Top 5 Pairs
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={data?.pairStats}>
                   <CartesianGrid strokeDasharray="3 3" horizontal={false} opacity={0.2}/>
                   <XAxis type="number" hide />
                   <YAxis dataKey="pair" type="category" width={80} className="font-bold" />
                   <Tooltip formatter={(val: any) => `$${Number(val).toFixed(2)}`} />
                   <Bar dataKey="pnl" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20}>
                      {data?.pairStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? "#3b82f6" : "#f59e0b"} />
                      ))}
                   </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* 3. YÖN ANALİZİ (LONG vs SHORT) */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-purple-500"/>
                Direction Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[300px] flex items-center justify-center gap-8">
               {data?.directionStats.map((stat) => (
                 <div key={stat.name} className="text-center">
                    <div className="text-sm text-gray-500 mb-2">{stat.name}</div>
                    <div className={`text-2xl font-bold ${stat.value >= 0 ? "text-green-600" : "text-red-600"}`}>
                      ${stat.value.toFixed(2)}
                    </div>
                    <div 
                      className={`h-32 w-16 mt-4 rounded-t-lg mx-auto ${stat.value >= 0 ? "bg-green-100" : "bg-red-100"}`}
                      style={{ height: `${Math.min(Math.abs(stat.value) / 10, 150)}px` }} 
                    ></div>
                 </div>
               ))}
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}