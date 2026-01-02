"use client";

import { useState, useEffect } from "react";
import Papa from "papaparse";
import { supabase } from "@/lib/supabase";
import { Database } from "@/types/database.types";
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslations } from "next-intl";

interface CsvImporterProps {
  onImportComplete: () => void;
}

export function CsvImporter({ onImportComplete }: CsvImporterProps) {
  const t = useTranslations("CsvImporter");
  const [open, setOpen] = useState(false);
  const [accounts, setAccounts] = useState<Database["public"]["Tables"]["accounts"]["Row"][]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [previewCount, setPreviewCount] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Hesapları çek (Kullanıcı hangi hesaba import edecek?)
  useEffect(() => {
    if (open) {
      const fetchAccounts = async () => {
        const { data } = await supabase.from("accounts").select("*");
        if (data) setAccounts(data);
      };
      fetchAccounts();
    }
  }, [open]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
      
      // Önizleme için satır sayısını öğrenelim
      Papa.parse(selectedFile, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          setPreviewCount(results.data.length);
        },
        error: (err) => {
          setError(t("readError") + err.message);
        }
      });
    }
  };

  const handleImport = async () => {
    if (!file || !selectedAccount) return;
    setUploading(true);
    setError(null);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const csvData = results.data as any[];
          
          // CSV verisini veritabanı formatına dönüştür (Mapping)
          const formattedTrades = csvData.map((row) => {
            // Tarih kontrolü
            const date = row.Date ? new Date(row.Date) : new Date();
            
            return {
              user_id: user.id,
              account_id: selectedAccount,
              pair: row.Pair?.toUpperCase() || "UNKNOWN",
              direction: row.Direction === "SHORT" ? "SHORT" : "LONG",
              status: row.Status === "CLOSED" ? "CLOSED" : "OPEN",
              entry_price: parseFloat(row.Price) || 0,
              quantity: parseFloat(row.Quantity) || 0,
              pnl: row.PnL ? parseFloat(row.PnL) : null,
              created_at: date.toISOString(), // created_at tarihini işlem tarihi yapıyoruz
              notes: "CSV Import",
            };
          });

          // Toplu Ekleme (Bulk Insert)
          // TypeScript hatasını aşmak için 'as any' kullanıyoruz
          const { error: insertError } = await (supabase.from("trades") as any)
            .insert(formattedTrades);

          if (insertError) throw insertError;

          // Başarılı
          setOpen(false);
          setFile(null);
          setPreviewCount(0);
          onImportComplete(); // Listeyi yenile
          alert(t("successMessage", { count: formattedTrades.length }));

        } catch (err: any) {
          setError(t("uploadError") + err.message);
          console.error(err);
        } finally {
          setUploading(false);
        }
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <FileSpreadsheet className="mr-2 h-4 w-4" /> {t("button")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>
            {t("description")}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {/* HESAP SEÇİMİ */}
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("selectAccountLabel")}</label>
            <Select onValueChange={setSelectedAccount} value={selectedAccount}>
              <SelectTrigger>
                <SelectValue placeholder={t("selectAccountPlaceholder")} />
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

          {/* DOSYA YÜKLEME */}
          <div className="space-y-2">
             <label className="text-sm font-medium">{t("csvFileLabel")}</label>
             <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-3 text-gray-400" />
                        <p className="text-sm text-gray-500">
                            {file ? file.name : t("dragDrop")}
                        </p>
                    </div>
                    <input type="file" className="hidden" accept=".csv" onChange={handleFileChange} />
                </label>
             </div>
          </div>

          {/* BİLGİLENDİRME / ÖNİZLEME */}
          {file && !error && (
             <Alert className="bg-blue-50 border-blue-200">
               <CheckCircle className="h-4 w-4 text-blue-600" />
               <AlertTitle>{t("fileReady")}</AlertTitle>
               <AlertDescription className="text-blue-700">
                 {t("tradesFound", { count: previewCount })}
               </AlertDescription>
             </Alert>
          )}

          {error && (
             <Alert variant="destructive">
               <AlertCircle className="h-4 w-4" />
               <AlertTitle>{t("errorTitle")}</AlertTitle>
               <AlertDescription>{error}</AlertDescription>
             </Alert>
          )}
          
          {/* ÖRNEK FORMAT BİLGİSİ */}
          <div className="text-xs text-gray-400 bg-gray-900 p-2 rounded font-mono">
            {t("requiredColumns")}<br/>
            Date, Pair, Direction, Price, Quantity, Status, PnL
          </div>

          <Button onClick={handleImport} disabled={uploading || !file || !selectedAccount}>
            {uploading ? t("importing") : t("import")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}