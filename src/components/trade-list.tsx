"use client";

import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { ArrowDown, ArrowUp, Filter, X } from "lucide-react"; // Filter ve X ikonları eklendi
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
import { Input } from "@/components/ui/input"; // Arama kutusu için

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

// Tip Tanımları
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

export function TradeList({ refreshTrigger }: { refreshTrigger?: number }) {
  const [trades, setTrades] = useState<TradeWithAccount[]>([]);
  const [loading, setLoading] = useState(true);

  // FİLTRE STATE'LERİ
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [directionFilter, setDirectionFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    fetchTrades();
  }, [refreshTrigger]);

  const fetchTrades = async () => {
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
      .order("created_at", { ascending: false });

    if (error) console.error("Hata:", error);
    else setTrades(data as unknown as TradeWithAccount[]);
    setLoading(false);
  };

  const handleTradeClosed = () => {
    fetchTrades();
  };

  // FİLTRELEME MANTIĞI (useMemo performans içindir)
  const filteredTrades = useMemo(() => {
    return trades.filter((trade) => {
      // 1. Durum Filtresi (Açık/Kapalı)
      if (statusFilter !== "ALL" && trade.status !== statusFilter) return false;

      // 2. Yön Filtresi (Long/Short)
      if (directionFilter !== "ALL" && trade.direction !== directionFilter)
        return false;

      // 3. Arama Filtresi (Parite veya Hesap Adı)
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const pairMatch = trade.pair.toLowerCase().includes(query);
        const accountMatch = trade.accounts?.name.toLowerCase().includes(query);
        if (!pairMatch && !accountMatch) return false;
      }

      return true;
    });
  }, [trades, statusFilter, directionFilter, searchQuery]);

  // Filtreleri temizleme fonksiyonu
  const clearFilters = () => {
    setStatusFilter("ALL");
    setDirectionFilter("ALL");
    setSearchQuery("");
  };

  if (loading) return <div>Yükleniyor...</div>;

  return (
    <div className="space-y-4">
      {/* --- FİLTRE ÇUBUĞU --- */}
      <div className="flex flex-col md:flex-row gap-3 items-end md:items-center justify-between bg-gray-50/50 p-3 rounded-lg border">
        <div className="flex gap-3 flex-1 w-full md:w-auto">
          {/* ARAMA KUTUSU */}
          <div className="w-full md:w-[200px]">
            <Input
              placeholder="Parite veya Hesap Ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 bg-white"
            />
          </div>

          {/* DURUM FİLTRESİ */}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px] h-9 bg-white">
              <SelectValue placeholder="Durum" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tüm Durumlar</SelectItem>
              <SelectItem value="OPEN">Açık İşlemler</SelectItem>
              <SelectItem value="CLOSED">Kapalı İşlemler</SelectItem>
            </SelectContent>
          </Select>

          {/* YÖN FİLTRESİ */}
          <Select value={directionFilter} onValueChange={setDirectionFilter}>
            <SelectTrigger className="w-[130px] h-9 bg-white">
              <SelectValue placeholder="Yön" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tüm Yönler</SelectItem>
              <SelectItem value="LONG">Long</SelectItem>
              <SelectItem value="SHORT">Short</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* FİLTRE TEMİZLE BUTONU (Sadece filtre aktifse görünsün) */}
        {(statusFilter !== "ALL" ||
          directionFilter !== "ALL" ||
          searchQuery) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="text-red-500 hover:text-red-700 h-9"
          >
            <X className="w-4 h-4 mr-2" /> Temizle
          </Button>
        )}
      </div>

      {/* --- TABLO --- */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tarih</TableHead>
              <TableHead>Parite</TableHead>
              <TableHead>Yön</TableHead>
              <TableHead>Hesap</TableHead>
              <TableHead className="text-right">Giriş</TableHead>
              <TableHead className="text-right">PnL</TableHead>
              <TableHead className="text-center">Durum</TableHead>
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
                  Filtrelere uygun işlem bulunamadı.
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
                      locale: tr,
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
                      // KAPALI İŞLEM: Sabit PnL Göster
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
                      // AÇIK İŞLEM: Canlı PnL Bileşenini Göster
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
                      {/* Varsa etiketleri göster */}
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
                        title="Grafiği Gör"
                      >
                        <ImageIcon className="w-4 h-4" />
                      </a>
                    )}
                  </TableCell>

                  <TableCell className="text-center">
                    {trade.status === "OPEN" ? (
                      <Badge className="bg-blue-500 hover:bg-blue-600">
                        Açık
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Kapalı</Badge>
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
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem className="text-red-600 cursor-pointer">
                              <Trash className="mr-2 h-4 w-4" /> Sil
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                        </DropdownMenuContent>
                      </DropdownMenu>

                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Emin misiniz?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Bu işlem geri alınamaz.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Vazgeç</AlertDialogCancel>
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
                            Sil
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
