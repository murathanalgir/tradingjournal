"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  addMonths, 
  subMonths 
} from "date-fns";
import { tr, enUS } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslations, useLocale } from "next-intl";

type DailyPnL = {
  date: string; // "2024-01-05" formatında
  total: number;
  count: number; // O gün kaç işlem yapıldı?
};

export function CalendarView({ 
  refreshTrigger,
  selectedAccountId
}: { 
  refreshTrigger: number;
  selectedAccountId: string;
}) {
  const t = useTranslations("CalendarView");
  const locale = useLocale();
  const dateLocale = locale === "tr" ? tr : enUS;
  
  const [currentDate, setCurrentDate] = useState(new Date()); // Şu an hangi ayı gösteriyoruz?
  const [dailyData, setDailyData] = useState<DailyPnL[]>([]);
  const [loading, setLoading] = useState(true);

  // Verileri çek ve günlere göre grupla
  useEffect(() => {
    if (selectedAccountId) {
      fetchMonthData();
    }
  }, [currentDate, refreshTrigger, selectedAccountId]);

  const fetchMonthData = async () => {
    setLoading(true);
    
    // Ayın başını ve sonunu bul (UTC sorunu yaşamamak için geniş aralık alıyoruz)
    const start = startOfWeek(startOfMonth(currentDate));
    const end = endOfWeek(endOfMonth(currentDate));

    // Sadece KAPALI işlemleri çek
    const { data, error } = await supabase
      .from("trades")
      .select("created_at, pnl, status")
      .eq("status", "CLOSED")
      .eq("account_id", selectedAccountId) // HESAP FİLTRESİ

      .gte("created_at", start.toISOString())
      .lte("created_at", end.toISOString());

    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }

    // Veriyi işle: Günlük toplama dönüştür
    const grouped: DailyPnL[] = [];
    
    (data as any[]).forEach((trade) => {
      const dayKey = format(new Date(trade.created_at), "yyyy-MM-dd");
      const existing = grouped.find((d) => d.date === dayKey);
      const pnl = trade.pnl || 0;

      if (existing) {
        existing.total += pnl;
        existing.count += 1;
      } else {
        grouped.push({ date: dayKey, total: pnl, count: 1 });
      }
    });

    setDailyData(grouped);
    setLoading(false);
  };

  // Takvimde gösterilecek günlerin listesini oluştur
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }); // Haftayı Pazartesi başlat
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  // Haftanın günlerini dinamik olarak oluştur (Pzt, Sal...)
  const weekDays = eachDayOfInterval({
    start: startOfWeek(new Date(), { weekStartsOn: 1 }),
    end: endOfWeek(new Date(), { weekStartsOn: 1 })
  }).map(day => format(day, "EEE", { locale: dateLocale }));

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  // Para formatlama
  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0, // Küsürat gösterme, sığmaz
    }).format(amount);
  };

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-xl font-bold capitalize">
          {format(currentDate, "MMMM yyyy", { locale: dateLocale })}
        </CardTitle>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={prevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={nextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Gün İsimleri (Pzt, Sal...) */}
        <div className="grid grid-cols-7 mb-2 text-center text-sm font-medium text-gray-500">
          {weekDays.map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        {/* Takvim Grid'i */}
        <div className="grid grid-cols-7 gap-1 h-[400px] md:h-[500px]">
          {calendarDays.map((day, idx) => {
            const dateKey = format(day, "yyyy-MM-dd");
            const dayData = dailyData.find((d) => d.date === dateKey);
            const isCurrentMonth = isSameMonth(day, monthStart);
            
            // Renk Belirleme Mantığı
            let bgClass = "bg-gray-50 dark:bg-gray-900"; // Varsayılan (Nötr)
            let textClass = "text-gray-700 dark:text-gray-300";

            if (dayData) {
              if (dayData.total > 0) {
                bgClass = "bg-green-100 dark:bg-green-900/30 border-green-200";
                textClass = "text-green-700 dark:text-green-400";
              } else if (dayData.total < 0) {
                bgClass = "bg-red-100 dark:bg-red-900/30 border-red-200";
                textClass = "text-red-700 dark:text-red-400";
              }
            }

            if (!isCurrentMonth) {
              bgClass = "bg-gray-50/50 opacity-40"; // Başka ayın günleri soluk olsun
            }

            return (
              <div
                key={idx}
                className={`
                  relative border rounded-md p-2 flex flex-col justify-between transition-all hover:brightness-95
                  ${bgClass}
                `}
              >
                <span className={`text-xs font-semibold ${!isCurrentMonth && "text-gray-400"}`}>
                  {format(day, "d")}
                </span>

                {dayData && (
                  <div className="text-center">
                    <div className={`text-sm font-bold ${textClass}`}>
                      {dayData.total > 0 ? "+" : ""}{formatMoney(dayData.total)}
                    </div>
                    <div className="text-[10px] text-gray-500 mt-1">
                      {t("tradeCount", { count: dayData.count })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}