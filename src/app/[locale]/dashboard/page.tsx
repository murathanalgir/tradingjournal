// TODO: LOGOUT EKLENECEK, ANASAYFA DUZENLENECEK BAYS

"use client";

import { useState } from "react";
import { AccountManager } from "@/components/account-manager";
import { TradeDialog } from "@/components/trade-dialog";
import { TradeList } from "@/components/trade-list";
import { ChartsSection } from "@/components/charts-section"; // Yeni import
import { CalendarView } from "@/components/calendar-view";
import { CsvImporter } from "@/components/csv-importer";
import { PositionSizeCalculator } from "@/components/position-size-calculator";
import { UserNav } from "@/components/user-nav";
import { LanguageSwitcher } from "@/components/language-switcher";
import { BarChart3 } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";

export default function DashboardPage() {
  const t = useTranslations("Dashboard");
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");

  const handleTradeAdded = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-900/50">
      {/* --- ÜST HEADER ÇUBUĞU --- */}
      <header className="sticky top-0 z-30 flex h-16 items-center border-b bg-white px-6 shadow-sm dark:bg-gray-950 dark:border-gray-800">
        <div className="flex items-center gap-2 font-bold text-xl mr-auto">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <BarChart3 className="w-5 h-5" />
          </div>
          <span className="hidden md:inline-block">TradeJournal</span>
        </div>

        <nav className="hidden md:flex items-center gap-6 mx-6">
          <Link
            href="/dashboard"
            className="text-sm font-medium transition-colors hover:text-primary"
          >
            {t("title")}
          </Link>
          <Link
            href="/analytics"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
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

        {/* Sağ Taraftaki Kullanıcı Menüsü */}
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <UserNav />
        </div>
      </header>

      {/* --- ANA İÇERİK --- */}
      <div className="container mx-auto p-4 md:p-8 space-y-8 pb-20">
        {/* Butonlar Alanı */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
            <p className="text-muted-foreground">
              {t("subtitle")}
            </p>
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            <PositionSizeCalculator />
            <CsvImporter onImportComplete={handleTradeAdded} />
            <TradeDialog onTradeAdded={handleTradeAdded} />
          </div>
        </div>

        {/* Diğer Bileşenler Aynen Kalıyor */}
        <AccountManager 
          selectedAccountId={selectedAccountId}
          onAccountChange={setSelectedAccountId}
        />
        
        {/* Account ID var ise componentleri render et, yoksa bekle (veya boş göster) */}
        {selectedAccountId && (
          <>
            <ChartsSection refreshTrigger={refreshKey} selectedAccountId={selectedAccountId} />

            <div className="grid gap-4">
              <h3 className="text-lg font-semibold leading-none tracking-tight">
                {t("performanceCalendar")}
              </h3>
              <CalendarView refreshTrigger={refreshKey} selectedAccountId={selectedAccountId} />
            </div>

            <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
              <h3 className="text-lg font-semibold leading-none tracking-tight mb-6">
                {t("tradeHistory")}
              </h3>
              <TradeList refreshTrigger={refreshKey} selectedAccountId={selectedAccountId} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
