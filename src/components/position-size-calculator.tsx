"use client";

import { useState, useEffect } from "react";
import { Calculator } from "lucide-react";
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
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";

export function PositionSizeCalculator() {
  const t = useTranslations("Calculator");
  const [open, setOpen] = useState(false);
  
  // Inputs
  const [portfolioSize, setPortfolioSize] = useState<string>("");
  const [riskPercentage, setRiskPercentage] = useState<string>("1");
  const [entryPrice, setEntryPrice] = useState<string>("");
  const [stopLoss, setStopLoss] = useState<string>("");

  // Outputs
  const [positionSize, setPositionSize] = useState<number | null>(null);
  const [positionValue, setPositionValue] = useState<number | null>(null);
  const [riskAmount, setRiskAmount] = useState<number | null>(null);

  useEffect(() => {
    calculate();
  }, [portfolioSize, riskPercentage, entryPrice, stopLoss]);

  const calculate = () => {
    const portfolio = parseFloat(portfolioSize);
    const risk = parseFloat(riskPercentage);
    const entry = parseFloat(entryPrice);
    const stop = parseFloat(stopLoss);

    if (isNaN(portfolio) || isNaN(risk) || isNaN(entry) || isNaN(stop)) {
      setPositionSize(null);
      setPositionValue(null);
      setRiskAmount(null);
      return;
    }

    if (entry === stop) return; // Divide by zero protection

    const riskAmt = portfolio * (risk / 100);
    const priceDiff = Math.abs(entry - stop);
    const size = riskAmt / priceDiff;
    const value = size * entry;

    setRiskAmount(riskAmt);
    setPositionSize(size);
    setPositionValue(value);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" title={t("tooltip")}>
          <Calculator className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="portfolio">{t("portfolio")}</Label>
              <Input
                id="portfolio"
                type="number"
                placeholder="1000"
                value={portfolioSize}
                onChange={(e) => setPortfolioSize(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="risk">{t("risk")}</Label>
              <Input
                id="risk"
                type="number"
                placeholder="1"
                value={riskPercentage}
                onChange={(e) => setRiskPercentage(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="entry">{t("entryPrice")}</Label>
              <Input
                id="entry"
                type="number"
                placeholder="50000"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stop">{t("stopLoss")}</Label>
              <Input
                id="stop"
                type="number"
                placeholder="49000"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
              />
            </div>
          </div>

          {positionSize !== null && (
            <Card className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800">
              <CardContent className="p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">{t("riskAmount")}</span>
                  <span className="font-bold text-red-500">${riskAmount?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">{t("positionSize")}</span>
                  <span className="font-bold text-blue-600 text-lg">{positionSize?.toFixed(4)} {t("unit")}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">{t("positionValue")}</span>
                  <span className="font-medium">${positionValue?.toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
