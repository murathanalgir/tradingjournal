"use client";

import { useEffect, useState } from "react";
import { getCurrentPrice } from "@/lib/price-service";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface LivePnlProps {
  pair: string;
  entryPrice: number;
  quantity: number;
  direction: "LONG" | "SHORT";
}

export function LivePnl({ pair, entryPrice, quantity, direction }: LivePnlProps) {
  const [currentPrice, setCurrentPrice] = useState<number | null>(null);
  const [pnl, setPnl] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    const fetchPrice = async () => {
      const price = await getCurrentPrice(pair);
      if (price) {
        setCurrentPrice(price);
        
        // PnL Hesaplama
        let calculatedPnl = 0;
        if (direction === "LONG") {
          calculatedPnl = (price - entryPrice) * quantity;
        } else {
          calculatedPnl = (entryPrice - price) * quantity;
        }
        setPnl(calculatedPnl);
      }
      setLoading(false);
    };

    // İlk yükleme
    fetchPrice();

    // 10 saniyede bir güncelle (API limitine takılmamak için)
    intervalId = setInterval(fetchPrice, 10000);

    return () => clearInterval(intervalId);
  }, [pair, entryPrice, quantity, direction]);

  if (loading) return <Loader2 className="w-3 h-3 animate-spin text-gray-400" />;
  if (pnl === null) return <span className="text-gray-400 text-xs">Fiyat Yok</span>;

  return (
    <div className="flex flex-col items-end">
      <Badge 
        variant="outline" 
        className={`${pnl >= 0 ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-700 border-red-200"} font-mono`}
      >
        {pnl >= 0 ? "+" : ""}{pnl.toFixed(2)} $
      </Badge>
      <span className="text-[10px] text-gray-400 mt-0.5">
        Canlı: {currentPrice}
      </span>
    </div>
  );
}