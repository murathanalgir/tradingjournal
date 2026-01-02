"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Database } from "@/types/database.types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

// Hangi trade'in kapatılacağını bilmemiz gerek
type Trade = {
  id: string;
  pair: string;
  direction: "LONG" | "SHORT";
  entry_price: number;
  quantity: number;
};

export function CloseTradeDialog({ 
  trade, 
  onClosed 
}: { 
  trade: Trade; 
  onClosed: () => void; 
}) {
  const t = useTranslations("CloseTrade");
  const tCommon = useTranslations("Common");
  const [open, setOpen] = useState(false);
  const [exitPrice, setExitPrice] = useState<string>("");
  const [pnl, setPnl] = useState<number | null>(null);

  // Fiyat değiştikçe tahmini PnL hesapla
  useEffect(() => {
    if (!exitPrice) {
      setPnl(null);
      return;
    }
    
    const currentPrice = parseFloat(exitPrice);
    if (isNaN(currentPrice)) return;

    let calculatedPnl = 0;
    
    if (trade.direction === "LONG") {
      // Long: (Çıkış - Giriş) * Adet
      calculatedPnl = (currentPrice - trade.entry_price) * trade.quantity;
    } else {
      // Short: (Giriş - Çıkış) * Adet
      calculatedPnl = (trade.entry_price - currentPrice) * trade.quantity;
    }
    
    setPnl(calculatedPnl);
  }, [exitPrice, trade]);

  const handleCloseTrade = async () => {
    if (!exitPrice) return;

    // TypeScript hatasını aşmak için 'as any' kullanıyoruz
    const { error } = await (supabase.from("trades") as any)
      .update({
        status: "CLOSED",
        exit_price: parseFloat(exitPrice),
        exit_date: new Date().toISOString(),
        pnl: pnl, // Hesaplanan kar/zararı kaydet
      })
      .eq("id", trade.id); // Sadece bu ID'li satırı güncelle

    if (error) {
      alert(tCommon("error") + ": " + error.message);
    } else {
      setOpen(false);
      onClosed(); // Listeyi yenile
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm" className="h-7 text-xs">
          {t("button")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t("title", { pair: trade.pair })}</DialogTitle>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">{t("entryPrice")}</span>
              <div className="font-mono">{trade.entry_price}</div>
            </div>
            <div>
              <span className="text-gray-500">{t("quantity")}</span>
              <div className="font-mono">{trade.quantity}</div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="exit-price">{t("exitPrice")}</Label>
            <Input
              id="exit-price"
              type="number"
              step="0.0000001"
              placeholder={t("exitPricePlaceholder")}
              value={exitPrice}
              onChange={(e) => setExitPrice(e.target.value)}
              className="text-lg font-bold"
            />
          </div>

          {/* Anlık Hesaplanan PnL Gösterimi */}
          {pnl !== null && (
            <div className={`p-4 rounded-lg text-center font-bold text-xl ${
              pnl >= 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            }`}>
              {pnl >= 0 ? "+" : ""}{pnl.toFixed(2)} $
            </div>
          )}
        </div>

        <DialogFooter>
          <Button onClick={handleCloseTrade} disabled={!exitPrice}>
            {t("confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}