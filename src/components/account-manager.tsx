"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Plus, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslations } from "next-intl";

// Tip tanımını basit tutalım
type Account = {
  id: string;
  name: string;
  currency: string;
};

export function AccountManager({
  selectedAccountId,
  onAccountChange,
}: {
  selectedAccountId: string;
  onAccountChange: (id: string) => void;
}) {
  const t = useTranslations("AccountManager");
  const [accounts, setAccounts] = useState<Account[]>([]);
  // const [selectedAccount, setSelectedAccount] = useState<string>(""); // Artık prop'tan geliyor
  const [open, setOpen] = useState(false);
  const [newAccountName, setNewAccountName] = useState("");
  const [loading, setLoading] = useState(false);

  // Hesapları Yükle
  useEffect(() => {
    fetchAccounts();
  }, []);

  // Seçili hesap değiştiğinde (veya ilk yüklendiğinde) üst bileşeni haberdar et
  // Ancak burada selectedAccountId zaten prop olarak geliyor.
  // Biz sadece yükleme sonrası İLK hesabı seçtirmek istiyorsak:

  const fetchAccounts = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("accounts")
      .select("*")
      .order("created_at", { ascending: true });

    if (data) {
      setAccounts(data as Account[]);
      // Eğer hiç seçim yapılmadıysa (veya geçerli değilse) ilk hesabı seç
      if (data.length > 0 && !selectedAccountId) {
        onAccountChange((data as Account[])[0].id);
      }
    }
  };

  // Yeni Hesap Ekle
  const handleAddAccount = async () => {
    if (!newAccountName.trim()) return;
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // --- DÜZELTME BURADA ---
      // TypeScript hatasını önlemek için 'as any' kullanıyoruz.
      const { error } = await supabase.from("accounts").insert([
        {
          name: newAccountName,
          user_id: user.id,
          currency: "USD",
        }
      ] as any); 

      if (error) throw error;

      await fetchAccounts();
      setNewAccountName("");
      setOpen(false);
    } catch (error: any) {
      alert(t("error") + ": " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-4 p-4 bg-white rounded-lg border shadow-sm dark:bg-gray-950 dark:border-gray-800">
      <div className="flex items-center gap-2">
        <div className="p-2 bg-blue-100 text-blue-600 rounded-full dark:bg-blue-900/30">
          <Wallet className="w-5 h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground font-medium">{t("activeAccount")}</span>
          
          <Select value={selectedAccountId} onValueChange={onAccountChange}>
            <SelectTrigger className="w-[180px] h-8 border-none shadow-none p-0 focus:ring-0 font-bold text-lg">
              <SelectValue placeholder={t("selectAccount")} />
            </SelectTrigger>
            <SelectContent>
              {accounts.map((acc) => (
                <SelectItem key={acc.id} value={acc.id}>
                  {acc.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="ml-auto">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Plus className="w-4 h-4" />
              {t("newAccount")}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{t("dialogTitle")}</DialogTitle>
              <DialogDescription>
                {t("dialogDescription")}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  {t("accountName")}
                </Label>
                <Input
                  id="name"
                  value={newAccountName}
                  onChange={(e) => setNewAccountName(e.target.value)}
                  placeholder={t("placeholder")}
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddAccount} disabled={loading}>
                {loading ? t("adding") : t("create")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}