"use client";

import { useState } from "react";
import { AccountManager } from "@/components/account-manager";
import { TradeDialog } from "@/components/trade-dialog";
import { TradeList } from "@/components/trade-list";
import { ChartsSection } from "@/components/charts-section"; // Yeni import
import { CalendarView } from "@/components/calendar-view";

export default function DashboardPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleTradeAdded = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="container mx-auto p-8 space-y-8 pb-20">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Finansal durumunuzun genel özeti.
          </p>
        </div>
        <TradeDialog onTradeAdded={handleTradeAdded} />
      </div>

      {/* Hesap Kartları */}
      <AccountManager />

      {/* YENİ: Grafikler Bölümü */}
      <ChartsSection refreshTrigger={refreshKey} />
      <div className="grid gap-4">
        <h3 className="text-lg font-semibold leading-none tracking-tight">
          Performans Takvimi
        </h3>
        <CalendarView refreshTrigger={refreshKey} />
      </div>
      {/* İşlem Listesi */}
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
        <h3 className="text-lg font-semibold leading-none tracking-tight mb-6">
          İşlem Geçmişi
        </h3>
        <TradeList refreshTrigger={refreshKey} />
      </div>
    </div>
  );
}
