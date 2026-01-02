"use client";

import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { format } from "date-fns";
import { tr, enUS } from "date-fns/locale";
import { ArrowDown, ArrowUp, Filter, X } from "lucide-react";
import { Image as ImageIcon } from "lucide-react";
import { LivePnl } from "@/components/live-pnl";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

import { CloseTradeDialog } from "@/components/close-trade-dialog";
import { TradeDialog } from "@/components/trade-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Trash } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useTranslations, useLocale } from "next-intl";

type TradeWithAccount = {
  id: string;
  account_id: string;
  pair: string;
  direction: "LONG" | "SHORT";
  status: "OPEN" | "CLOSED";
  entry_price: number;
  quantity: number;
  pnl: number | null;
  created_at: string;
  notes: string | null;
  accounts: {
    name: string;
    currency: string;
  } | null;
  screenshot_url: string | null;
  tags: string[] | null;
};

export function TradeList({ 
  refreshTrigger, 
  selectedAccountId 
}: { 
  refreshTrigger?: number;
  selectedAccountId: string;
}) {
  const t = useTranslations("TradeList");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const dateLocale = locale === "tr" ? tr : enUS;

  const [trades, setTrades] = useState<TradeWithAccount[]>([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [directionFilter, setDirectionFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    if (selectedAccountId) {
      fetchTrades();
    }
  }, [refreshTrigger, selectedAccountId]);

  const fetchTrades = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("trades")
      .select(
        `
        *,
        accounts (
          name,
          currency
        )
      `
      )
      .eq("account_id", selectedAccountId) // FİLTRELEME BURADA
      .order("created_at", { ascending: false });

    if (error) console.error("Error:", error);
    else setTrades(data as unknown as TradeWithAccount[]);
    setLoading(false);
  };

  const handleTradeClosed = () => {
    fetchTrades();
  };

  const handleShareTrade = (tradeId: string) => {

    const url = `${window.location.origin}/${locale}/share/${tradeId}`;
    navigator.clipboard.writeText(url).then(() => {
     alert(t("linkCopied"));
    });
  };

  const filteredTrades = useMemo(() => {
    return trades.filter((trade) => {
      if (statusFilter !== "ALL" && trade.status !== statusFilter) return false;
      if (directionFilter !== "ALL" && trade.direction !== directionFilter)
        return false;

      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const pairMatch = trade.pair.toLowerCase().includes(query);
        const accountMatch = trade.accounts?.name.toLowerCase().includes(query);
        if (!pairMatch && !accountMatch) return false;
      }

      return true;
    });
  }, [trades, statusFilter, directionFilter, searchQuery]);

  const clearFilters = () => {
    setStatusFilter("ALL");
    setDirectionFilter("ALL");
    setSearchQuery("");
  };

  if (loading) return <div>{tCommon("loading")}</div>;

  return (
    <div className="space-y-4">
      {/* --- FILTER BAR --- */}
      <div className="flex flex-col md:flex-row gap-3 items-end md:items-center justify-between bg-gray-50/50 p-3 rounded-lg border">
        <div className="flex gap-3 flex-1 w-full md:w-auto">

          <div className="w-full md:w-[200px]">
            <Input
              placeholder={t("searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 bg-white"
            />
          </div>


          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px] h-9 bg-white">
              <SelectValue placeholder={t("status")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">{t("allStatuses")}</SelectItem>
              <SelectItem value="OPEN">{t("openTrades")}</SelectItem>
              <SelectItem value="CLOSED">{t("closedTrades")}</SelectItem>
            </SelectContent>
          </Select>


          <Select value={directionFilter} onValueChange={setDirectionFilter}>
            <SelectTrigger className="w-[130px] h-9 bg-white">
              <SelectValue placeholder={t("direction")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">{t("allDirections")}</SelectItem>
              <SelectItem value="LONG">Long</SelectItem>
              <SelectItem value="SHORT">Short</SelectItem>
            </SelectContent>
          </Select>
        </div>


        {(statusFilter !== "ALL" ||
          directionFilter !== "ALL" ||
          searchQuery) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="text-red-500 hover:text-red-700 h-9"
          >
            <X className="w-4 h-4 mr-2" /> {tCommon("clear")}
          </Button>
        )}
      </div>

      {/* --- TABLE --- */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("date")}</TableHead>
              <TableHead>{t("pair")}</TableHead>
              <TableHead>{t("direction")}</TableHead>
              <TableHead>{t("account")}</TableHead>
              <TableHead className="text-right">{t("entry")}</TableHead>
              <TableHead className="text-right">{t("pnl")}</TableHead>
              <TableHead className="text-center">{t("status")}</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTrades.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="h-24 text-center text-muted-foreground"
                >
                  {t("noTradesFound")}
                </TableCell>
              </TableRow>
            ) : (
              filteredTrades.map((trade) => (
                <TableRow
                  key={trade.id}
                  className={trade.status === "CLOSED" ? "bg-gray-50/50" : ""}
                >
                  <TableCell className="text-xs text-gray-500 font-medium">
                    {format(new Date(trade.created_at), "dd MMM HH:mm", {
                      locale: dateLocale,
                    })}
                  </TableCell>

                  <TableCell className="font-bold">{trade.pair}</TableCell>

                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        trade.direction === "LONG"
                          ? "text-green-600 bg-green-50"
                          : "text-red-600 bg-red-50"
                      }
                    >
                      {trade.direction === "LONG" ? (
                        <ArrowUp className="w-3 h-3 mr-1" />
                      ) : (
                        <ArrowDown className="w-3 h-3 mr-1" />
                      )}
                      {trade.direction}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-gray-600 text-sm">
                    {trade.accounts?.name || "-"}
                  </TableCell>

                  <TableCell className="text-right font-mono text-sm">
                    ${trade.entry_price}
                  </TableCell>

                  <TableCell className="text-right font-bold font-mono text-sm">
                    {trade.status === "CLOSED" ? (
                      trade.pnl !== null ? (
                        <span
                          className={
                            trade.pnl >= 0 ? "text-green-600" : "text-red-600"
                          }
                        >
                          {trade.pnl > 0 ? "+" : ""}
                          {trade.pnl.toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )
                    ) : (
                      <LivePnl
                        pair={trade.pair}
                        entryPrice={trade.entry_price}
                        quantity={trade.quantity}
                        direction={trade.direction}
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="font-bold">{trade.pair}</span>
                      {trade.tags && trade.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {trade.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {trade.screenshot_url && (
                      <a
                        href={trade.screenshot_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:text-blue-700"
                        title={t("viewChart")}
                      >
                        <ImageIcon className="w-4 h-4" />
                      </a>
                    )}
                  </TableCell>

                  <TableCell className="text-center">
                    {trade.status === "OPEN" ? (
                      <Badge className="bg-blue-500 hover:bg-blue-600">
                        {t("open")}
                      </Badge>
                    ) : (
                      <Badge variant="secondary">{t("closed")}</Badge>
                    )}
                  </TableCell>

                  <TableCell className="flex items-center justify-end gap-2 pr-4">
                    {trade.status === "OPEN" && (
                      <CloseTradeDialog
                        trade={trade}
                        onClosed={handleTradeClosed}
                      />
                    )}

                    <AlertDialog>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <div onSelect={(e) => e.preventDefault()}>
                            <TradeDialog
                              tradeToEdit={{
                                id: trade.id,
                                account_id: trade.account_id,
                                pair: trade.pair,
                                direction: trade.direction,
                                status: trade.status,
                                entry_price: trade.entry_price,
                                quantity: trade.quantity,
                                notes: trade.notes,
                                screenshot_url: trade.screenshot_url,
                                tags: trade.tags,
                              }}
                              onTradeAdded={handleTradeClosed}
                            />
                          </div>
                          <DropdownMenuItem
                            onClick={() => handleShareTrade(trade.id)}
                            className="text-blue-600 cursor-pointer"
                          >
                            <ImageIcon className="mr-2 h-4 w-4" /> {t("shareTrade")}
                          </DropdownMenuItem>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem className="text-red-600 cursor-pointer">
                              <Trash className="mr-2 h-4 w-4" /> {tCommon("delete")}
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                        </DropdownMenuContent>
                      </DropdownMenu>

                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>{tCommon("areYouSure")}</AlertDialogTitle>
                          <AlertDialogDescription>
                            {tCommon("irreversibleAction")}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>{tCommon("cancel")}</AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-red-600"
                            onClick={async () => {
                              await supabase
                                .from("trades")
                                .delete()
                                .eq("id", trade.id);
                              handleTradeClosed();
                            }}
                          >
                            {tCommon("delete")}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
