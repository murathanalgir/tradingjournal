import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getTranslations } from "next-intl/server";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/routing";
import { ArrowLeft, ExternalLink, Calendar, DollarSign, TrendingUp, TrendingDown, Target } from "lucide-react";
import { format } from "date-fns";

type Props = {
  params: Promise<{ id: string; locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id, locale } = await params;
  const t = await getTranslations({ locale, namespace: "Share" });

  const { data } = await supabase
    .from("trades")
    .select("pair, direction")
    .eq("id", id)
    .single();

  const trade = data as any;

  if (!trade) {
    return {
      title: t("notFound"),
    };
  }

  return {
    title: `${trade.pair} (${trade.direction}) - ${t("tradeDetails")}`,
    description: `${t("sharedBy")}`,
  };
}

export default async function ShareTradePage({ params }: Props) {
  const { id, locale } = await params;
  const t = await getTranslations({ locale, namespace: "Share" });
  const tCommon = await getTranslations({ locale, namespace: "Common" });


  
  const { data, error } = await supabase
    .from("trades")
    .select("*")
    .eq("id", id)
    .single();

  const trade = data as any;

  if (error || !trade) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h1 className="text-2xl font-bold mb-4">{t("notFound")}</h1>
        <Link href="/">
          <Button>{t("returnToHome")}</Button>
        </Link>
      </div>
    );
  }

  const isWin = trade.pnl > 0;
  const isLoss = trade.pnl < 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8 flex items-center justify-center">
      <Card className="w-full max-w-3xl shadow-lg">
        <CardHeader className="border-b space-y-4 pb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                 <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                   <TrendingUp className="w-6 h-6" />
                 </div>
              </Link>
              <div>
                <CardTitle className="text-2xl font-bold">{trade.pair}</CardTitle>
                <div className="text-sm text-muted-foreground flex gap-2 items-center">
                  <span>{format(new Date(trade.entry_date), "yyyy-MM-dd HH:mm")}</span>
                  <span>•</span>
                  <span>{t("publicView")}</span>
                </div>
              </div>
            </div>
            <Badge 
              variant={trade.direction === "Long" ? "default" : "destructive"}
              className="text-lg px-4 py-1"
            >
              {trade.direction}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="pt-6 space-y-8">

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             <div className="p-4 bg-muted/50 rounded-lg">
               <div className="text-xs text-muted-foreground uppercase font-bold mb-1">{t("entry")}</div>
               <div className="text-xl font-mono">{trade.entry_price}</div>
             </div>
             <div className="p-4 bg-muted/50 rounded-lg">
               <div className="text-xs text-muted-foreground uppercase font-bold mb-1">{t("exit")}</div>
               <div className="text-xl font-mono">{trade.exit_price || "-"}</div>
             </div>
             <div className="p-4 bg-muted/50 rounded-lg">
               <div className="text-xs text-muted-foreground uppercase font-bold mb-1">{t("pnl")}</div>
               <div className={`text-xl font-bold ${isWin ? "text-green-500" : isLoss ? "text-red-500" : ""}`}>
                 {trade.pnl ? `$${trade.pnl}` : "-"}
               </div>
             </div>
             <div className="p-4 bg-muted/50 rounded-lg">
               <div className="text-xs text-muted-foreground uppercase font-bold mb-1">ROI</div>
               <div className={`text-xl font-bold ${isWin ? "text-green-500" : isLoss ? "text-red-500" : ""}`}>
                 {trade.status}
               </div>
             </div>
          </div>


          {trade.screenshot_url && (
            <div className="rounded-xl overflow-hidden border bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={trade.screenshot_url} 
                alt="Trade Screenshot" 
                className="w-full h-auto object-contain max-h-[500px]"
              />
            </div>
          )}


          {trade.notes && (
            <div className="bg-muted p-4 rounded-lg italic text-muted-foreground">
              "{trade.notes}"
            </div>
          )}
        </CardContent>

        <CardFooter className="bg-muted/30 p-6 flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              {t("sharedBy")}
            </div>
            <Link href="/">
              <Button variant="outline" className="gap-2">
                {t("returnToHome")}
                <ExternalLink className="w-4 h-4" />
              </Button>
            </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
