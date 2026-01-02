"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabase } from "@/lib/supabase";
import { Database } from "@/types/database.types";
import { Plus, Pencil, CheckSquare } from "lucide-react";
import { ImageUpload } from "@/components/ui/image-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TagInput } from "@/components/ui/tag-input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslations } from "next-intl";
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
import { Card, CardContent } from "@/components/ui/card";

// Form Şeması
const formSchema = z.object({
  account_id: z.string().min(1, "selectAccount"), // Translation key
  strategy_id: z.string().optional(),
  pair: z.string().min(2, "shortPairName"), // Translation key
  direction: z.enum(["LONG", "SHORT"]),
  status: z.enum(["OPEN", "CLOSED"]),
  entry_price: z.coerce.number().positive(),
  quantity: z.coerce.number().positive(),
  notes: z.string().optional(),
  screenshot_url: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

type TradeData = {
  id: string;
  account_id: string;
  strategy_id?: string | null;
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
  tradeToEdit?: TradeData;
}

type Strategy = Database["public"]["Tables"]["strategies"]["Row"];
type StrategyRule = Database["public"]["Tables"]["strategy_rules"]["Row"];

export function TradeDialog({ onTradeAdded, tradeToEdit }: TradeDialogProps) {
  const t = useTranslations("TradeDialog");
  const tCommon = useTranslations("Common");
  const [open, setOpen] = useState(false);
  const [accounts, setAccounts] = useState<
    Database["public"]["Tables"]["accounts"]["Row"][]
  >([]);
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [selectedStrategyRules, setSelectedStrategyRules] = useState<StrategyRule[]>([]);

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
      strategy_id: "none",
    },
  });

  const selectedStrategyId = form.watch("strategy_id");

  useEffect(() => {
    if (selectedStrategyId && selectedStrategyId !== "none") {
      const fetchRules = async () => {
        const { data } = await supabase
          .from("strategy_rules")
          .select("*")
          .eq("strategy_id", selectedStrategyId)
          .order("order_index", { ascending: true });
        
        if (data) setSelectedStrategyRules(data);
      };
      fetchRules();
    } else {
      setSelectedStrategyRules([]);
    }
  }, [selectedStrategyId]);

  useEffect(() => {
    if (open) {
      const fetchData = async () => {
        const { data: accData } = await supabase.from("accounts").select("*");
        if (accData) setAccounts(accData);

        const { data: stratData } = await supabase.from("strategies").select("*").order("name", { ascending: true });
        if (stratData) setStrategies(stratData);
      };
      fetchData();

      if (tradeToEdit) {
        form.reset({
          account_id: tradeToEdit.account_id,
          strategy_id: tradeToEdit.strategy_id || "none",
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
        form.reset({
          pair: "",
          direction: "LONG",
          status: "OPEN",
          entry_price: 0,
          quantity: 0,
          notes: "",
          screenshot_url: "",
          tags: [],
          strategy_id: "none",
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
    const strategyIdToSave = values.strategy_id === "none" ? null : values.strategy_id;

    if (tradeToEdit) {
      const res = await (supabase.from("trades") as any)
        .update({
          account_id: values.account_id,
          strategy_id: strategyIdToSave,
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
      const res = await (supabase.from("trades") as any).insert({
        user_id: user.id,
        account_id: values.account_id,
        strategy_id: strategyIdToSave,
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
      alert(tCommon("error") + ": " + error.message);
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
          <div className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground w-full">
            <Pencil className="mr-2 h-4 w-4" /> {tCommon("edit")}
          </div>
        ) : (
          <Button>
            <Plus className="mr-2 h-4 w-4" /> {t("newTrade")}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {tradeToEdit ? t("editTrade") : t("newTrade")}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* ACCOUNT SELECTION */}
            <FormField
              control={form.control}
              name="account_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("account")}</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("selectAccount")} />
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
                  <FormMessage>
                    {form.formState.errors.account_id?.message && t(`errors.${form.formState.errors.account_id.message}`)}
                  </FormMessage>
                </FormItem>
              )}
            />

            {/* STRATEGY SELECTION */}
            <FormField
              control={form.control}
              name="strategy_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("strategy")}</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("selectStrategy")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">{t("noStrategy")}</SelectItem>
                      {strategies.map((strat) => (
                        <SelectItem key={strat.id} value={strat.id}>
                          {strat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* STRATEGY RULES */}
            {selectedStrategyRules.length > 0 && (
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-3 space-y-2">
                  <div className="text-xs font-bold text-blue-700 mb-2">{t("strategyRules")}</div>
                  {selectedStrategyRules.map((rule) => (
                    <div key={rule.id} className="flex items-start gap-2">
                      <div className="mt-0.5">
                        <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                      </div>
                      <span className="text-sm text-gray-700">{rule.rule_text}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* PAIR */}
            <FormField
              control={form.control}
              name="pair"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("pair")}</FormLabel>
                  <FormControl>
                    <Input placeholder="BTC/USDT" {...field} />
                  </FormControl>
                  <FormMessage>
                     {form.formState.errors.pair?.message && t(`errors.${form.formState.errors.pair.message}`)}
                  </FormMessage>
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="direction"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("direction")}</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        value={field.value}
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
                    <FormLabel>{t("status")}</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t("status")} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="OPEN">
                          {t("open")}
                        </SelectItem>
                        <SelectItem value="CLOSED">{t("closed")}</SelectItem>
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
                    <FormLabel>{t("entryPrice")}</FormLabel>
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
                    <FormLabel>{t("quantity")}</FormLabel>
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
                  <FormLabel>{t("chartScreenshot")}</FormLabel>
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
                  <FormLabel>{t("tags")}</FormLabel>
                  <FormControl>
                    <TagInput
                      value={field.value || []}
                      onChange={field.onChange}
                      placeholder={t("tagsPlaceholder")}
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
                  <FormLabel>{t("notes")}</FormLabel>
                  <FormControl>
                    <Textarea placeholder={t("notesPlaceholder")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full">
              {tradeToEdit ? tCommon("update") : tCommon("save")}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
