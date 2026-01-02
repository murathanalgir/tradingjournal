"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabase } from "@/lib/supabase";
import { Database } from "@/types/database.types";
import { Plus, Pencil } from "lucide-react";
import { ImageUpload } from "@/components/ui/image-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TagInput } from "@/components/ui/tag-input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

// Form Şeması
const formSchema = z.object({
  account_id: z.string().min(1, "Lütfen bir hesap seçin"),
  pair: z.string().min(2, "Parite adı çok kısa"),
  direction: z.enum(["LONG", "SHORT"]),
  status: z.enum(["OPEN", "CLOSED"]),
  entry_price: z.coerce.number().positive(),
  quantity: z.coerce.number().positive(),
  notes: z.string().optional(),
  screenshot_url: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

// Düzenlenecek verinin tipi (TradeList'ten gelecek)
type TradeData = {
  id: string;
  account_id: string;
  pair: string;
  direction: "LONG" | "SHORT";
  status: "OPEN" | "CLOSED";
  entry_price: number | null;
  quantity: number | null;
  notes: string | null;
  screenshot_url?: string | null;
  tags?: string[] | null;
};

interface TradeDialogProps {
  onTradeAdded?: () => void;
  tradeToEdit?: TradeData; // Eğer bu gelirse "Düzenleme Modu"ndayız demektir
}

export function TradeDialog({ onTradeAdded, tradeToEdit }: TradeDialogProps) {
  const [open, setOpen] = useState(false);
  const [accounts, setAccounts] = useState<
    Database["public"]["Tables"]["accounts"]["Row"][]
  >([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      pair: "",
      direction: "LONG",
      status: "OPEN",
      entry_price: 0,
      quantity: 0,
      notes: "",
      screenshot_url: "",
      tags: [],
    },
  });

  // Modal açılınca hesapları çek ve eğer düzenleme modundaysak verileri doldur
  useEffect(() => {
    if (open) {
      const fetchAccounts = async () => {
        const { data } = await supabase.from("accounts").select("*");
        if (data) setAccounts(data);
      };
      fetchAccounts();

      if (tradeToEdit) {
        // Formu eski verilerle doldur
        form.reset({
          account_id: tradeToEdit.account_id,
          pair: tradeToEdit.pair,
          direction: tradeToEdit.direction,
          status: tradeToEdit.status,
          entry_price: tradeToEdit.entry_price || 0,
          quantity: tradeToEdit.quantity || 0,
          notes: tradeToEdit.notes || "",
          screenshot_url: tradeToEdit.screenshot_url || "",
          tags: tradeToEdit.tags || [],
        });
      } else {
        // Yeni ekleme moduysa formu temizle
        form.reset({
          pair: "",
          direction: "LONG",
          status: "OPEN",
          entry_price: 0,
          quantity: 0,
          notes: "",
          screenshot_url: "",
          tags: []
        });
      }
    }
  }, [open, tradeToEdit, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    let error;

    if (tradeToEdit) {
      // GÜNCELLEME (UPDATE)
      // TypeScript hatasını aşmak için 'as any' kullanıyoruz
      const res = await (supabase.from("trades") as any)
        .update({
          account_id: values.account_id,
          pair: values.pair.toUpperCase(),
          direction: values.direction,
          status: values.status,
          entry_price: values.entry_price,
          quantity: values.quantity,
          notes: values.notes,
          screenshot_url: values.screenshot_url,
          tags: values.tags,
        })
        .eq("id", tradeToEdit.id);
      error = res.error;
    } else {
      // YENİ EKLEME (INSERT)
      const res = await (supabase.from("trades") as any).insert({
        user_id: user.id,
        account_id: values.account_id,
        pair: values.pair.toUpperCase(),
        direction: values.direction,
        status: values.status,
        entry_price: values.entry_price,
        quantity: values.quantity,
        notes: values.notes,
        screenshot_url: values.screenshot_url,
        tags: values.tags,
      });
      error = res.error;
    }

    if (error) {
      alert("Hata: " + error.message);
    } else {
      setOpen(false);
      form.reset();
      if (onTradeAdded) onTradeAdded();
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {tradeToEdit ? (
          // Düzenleme butonu (Dropdown içinde kullanılacak)
          <div className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground w-full">
            <Pencil className="mr-2 h-4 w-4" /> Düzenle
          </div>
        ) : (
          // Yeni Ekleme butonu (Dashboard üstünde)
          <Button>
            <Plus className="mr-2 h-4 w-4" /> Yeni Trade Ekle
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {tradeToEdit ? "İşlemi Düzenle" : "Yeni İşlem Girişi"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* HESAP SEÇİMİ */}
            <FormField
              control={form.control}
              name="account_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hesap / Cüzdan</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Hesap Seçin" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {accounts.map((acc) => (
                        <SelectItem key={acc.id} value={acc.id}>
                          {acc.name} ({acc.currency})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* PARİTE */}
            <FormField
              control={form.control}
              name="pair"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Parite (Symbol)</FormLabel>
                  <FormControl>
                    <Input placeholder="BTC/USDT" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="direction"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Yön</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        value={field.value} // Value prop'unu eklemeyi unutmayın
                        className="flex space-x-4"
                      >
                        <FormItem className="flex items-center space-x-2">
                          <FormControl>
                            <RadioGroupItem value="LONG" />
                          </FormControl>
                          <FormLabel className="font-normal text-green-600">
                            LONG
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2">
                          <FormControl>
                            <RadioGroupItem value="SHORT" />
                          </FormControl>
                          <FormLabel className="font-normal text-red-600">
                            SHORT
                          </FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Durum</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Durum" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="OPEN">
                          Açık (Devam Ediyor)
                        </SelectItem>
                        <SelectItem value="CLOSED">Kapandı</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="entry_price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Giriş Fiyatı</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.0000001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Miktar (Size)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="screenshot_url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Grafik Ekran Görüntüsü</FormLabel>
                  <FormControl>
                    <ImageUpload
                      value={field.value || null}
                      onChange={field.onChange}
                      onRemove={() => field.onChange("")}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tags"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Etiketler (Psikoloji / Strateji)</FormLabel>
                  <FormControl>
                    <TagInput
                      value={field.value || []}
                      onChange={field.onChange}
                      placeholder="Örn: Scalp, FOMO, Hata..."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notlar</FormLabel>
                  <FormControl>
                    <Textarea placeholder="İşlem stratejisi..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full">
              {tradeToEdit ? "Güncelle" : "Kaydet"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
