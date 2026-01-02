"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Plus, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// Tip tanımlarımızı genişletiyoruz
type AccountWithPnL = {
  id: string;
  name: string;
  currency: string;
  trades: { pnl: number | null }[]; // İlişkili işlemlerden gelen pnl verisi
};

export function AccountManager() {
  const [accounts, setAccounts] = useState<AccountWithPnL[]>([]);
  const [loading, setLoading] = useState(true);
  const [newAccountName, setNewAccountName] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  // Listeyi yenileme fonksiyonu
  const fetchAccounts = async () => {
    // Hesapları çekerken, ilişkili 'trades' tablosundan sadece 'pnl' sütununu da istiyoruz.
    const { data, error } = await supabase
      .from("accounts")
      .select(`
        *,
        trades (
          pnl
        )
      `)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Hata:", error);
    } else {
      // Supabase'den gelen veriyi tipimize uygun hale getiriyoruz
      setAccounts(data as unknown as AccountWithPnL[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  // Hesap Ekleme
  const handleCreateAccount = async () => {
    if (!newAccountName) return;
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase.from("accounts").insert({
      name: newAccountName,
      user_id: user.id,
      currency: "USD",
    });

    if (!error) {
      setNewAccountName("");
      setIsOpen(false);
      fetchAccounts();
    }
  };

  // Bakiyeyi Hesaplayan Yardımcı Fonksiyon
  const calculateBalance = (trades: { pnl: number | null }[] | null | undefined) => {
    // Eğer trades "yoksa" veya bir dizi değilse, bakiye 0'dır.
    if (!trades || !Array.isArray(trades)) return 0;
    
    return trades.reduce((sum, trade) => sum + (trade.pnl || 0), 0);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight">Hesaplarım</h2>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" /> Yeni Hesap Ekle
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Yeni Borsa/Cüzdan Hesabı</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Hesap Adı</Label>
                <Input
                  id="name"
                  placeholder="Örn: Binance Futures"
                  value={newAccountName}
                  onChange={(e) => setNewAccountName(e.target.value)}
                />
              </div>
              <Button onClick={handleCreateAccount}>Oluştur</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
        {loading ? (
          <p className="text-sm text-gray-500">Yükleniyor...</p>
        ) : accounts.length === 0 ? (
          <div className="col-span-full rounded-lg border border-dashed p-8 text-center text-gray-500">
            Henüz hiç hesap eklemediniz.
          </div>
        ) : (
          accounts.map((account) => {
            const balance = calculateBalance(account.trades);
            
            return (
              <Card key={account.id} className="hover:bg-gray-50 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {account.name}
                  </CardTitle>
                  <Wallet className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${balance >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {/* Para birimi formatlama */}
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: "USD",
                    }).format(balance)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Toplam PnL
                  </p>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}