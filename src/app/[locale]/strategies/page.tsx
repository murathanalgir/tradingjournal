"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Database } from "@/types/database.types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash, Edit, CheckSquare, Save, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { UserNav } from "@/components/user-nav";
import { LanguageSwitcher } from "@/components/language-switcher";
import { BarChart3 } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";

type Strategy = Database["public"]["Tables"]["strategies"]["Row"];
type StrategyRule = Database["public"]["Tables"]["strategy_rules"]["Row"];

export default function StrategiesPage() {
  const t = useTranslations("Strategies");
  const tCommon = useTranslations("Common");
  const tDashboard = useTranslations("Dashboard");
  
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStrategy, setEditingStrategy] = useState<Strategy | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [rules, setRules] = useState<string[]>([""]); // Yeni strateji için kurallar

  useEffect(() => {
    fetchStrategies();
  }, []);

  const fetchStrategies = async () => {
    const { data, error } = await supabase
      .from("strategies")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) console.error("Stratejiler çekilemedi:", error);
    else setStrategies(data || []);
    setLoading(false);
  };

  const handleSaveStrategy = async () => {
    if (!name.trim()) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    let strategyId = editingStrategy?.id;

    if (editingStrategy) {
      // GÜNCELLEME
      // TypeScript hatasını aşmak için 'as any' kullanıyoruz
      const { error } = await (supabase.from("strategies") as any)
        .update({ name, description })
        .eq("id", editingStrategy.id);

      if (error) {
        alert("Güncelleme hatası: " + error.message);
        return;
      }
    } else {
      // YENİ EKLEME
      const { data, error } = await (supabase.from("strategies") as any)
        .insert({
          user_id: user.id,
          name,
          description,
        })
        .select()
        .single();

      if (error) {
        alert("Ekleme hatası: " + error.message);
        return;
      }
      strategyId = data.id;
    }

    // Kuralları Kaydet (Sadece yeni eklemede veya edit modunda kural ekleme mantığı eklenebilir)
    // Şimdilik basitlik adına: Edit modunda kuralları ellemiyoruz, sadece yeni eklemede kaydediyoruz.
    // Gelişmiş versiyonda kurallar ayrı bir componentte yönetilmeli.
    if (!editingStrategy && strategyId && rules.length > 0) {
      const validRules = rules.filter((r) => r.trim() !== "");
      if (validRules.length > 0) {
        const rulesToInsert = validRules.map((rule, index) => ({
          strategy_id: strategyId!,
          rule_text: rule,
          order_index: index,
        }));

        const { error: rulesError } = await (supabase.from("strategy_rules") as any)
          .insert(rulesToInsert);
          
        if (rulesError) console.error("Kural ekleme hatası:", rulesError);
      }
    }

    setIsDialogOpen(false);
    resetForm();
    fetchStrategies();
  };

  const handleDeleteStrategy = async (id: string) => {
    if (!confirm(tCommon("confirmDelete"))) return;

    const { error } = await supabase.from("strategies").delete().eq("id", id);
    if (error) alert("Silme hatası: " + error.message);
    else fetchStrategies();
  };

  const openEditDialog = (strategy: Strategy) => {
    setEditingStrategy(strategy);
    setName(strategy.name);
    setDescription(strategy.description || "");
    setRules([]); // Edit modunda kuralları şimdilik boş geçiyoruz, ayrı bir yerde düzenlenebilir
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setEditingStrategy(null);
    setName("");
    setDescription("");
    setRules([""]);
  };

  const handleAddRuleInput = () => {
    setRules([...rules, ""]);
  };

  const handleRuleChange = (index: number, value: string) => {
    const newRules = [...rules];
    newRules[index] = value;
    setRules(newRules);
  };

  const handleRemoveRuleInput = (index: number) => {
    const newRules = rules.filter((_, i) => i !== index);
    setRules(newRules);
  };

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-900/50">
      {/* HEADER */}
      <header className="sticky top-0 z-30 flex h-16 items-center border-b bg-white px-6 shadow-sm dark:bg-gray-950 dark:border-gray-800">
        <div className="flex items-center gap-2 font-bold text-xl mr-auto">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <BarChart3 className="w-5 h-5" />
          </div>
          <span className="hidden md:inline-block">TradeJournal</span>
        </div>
        
        {/* Navigasyon Linkleri */}
        <nav className="hidden md:flex items-center gap-6 mx-6">
            <Link href="/dashboard" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
              {tDashboard("title")}
            </Link>
            <Link href="/analytics" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
              {tDashboard("analytics")}
            </Link>
            <Link href="/strategies" className="text-sm font-medium transition-colors hover:text-primary">
              {tDashboard("strategies")}
            </Link>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <UserNav />
        </div>
      </header>

      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">{t("title")}</h1>
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" /> {t("newStrategy")}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>{editingStrategy ? t("editStrategy") : t("createStrategy")}</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">{t("strategyName")}</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Örn: RSI Uyumsuzluğu"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">{t("description")}</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Stratejinin mantığı nedir?"
                  />
                </div>

                {!editingStrategy && (
                  <div className="space-y-2">
                    <Label>{t("rules")}</Label>
                    <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
                      {rules.map((rule, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            value={rule}
                            onChange={(e) => handleRuleChange(index, e.target.value)}
                            placeholder={`Kural ${index + 1}`}
                          />
                          {rules.length > 1 && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveRuleInput(index)}
                            >
                              <X className="h-4 w-4 text-red-500" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full mt-2"
                      onClick={handleAddRuleInput}
                    >
                      <Plus className="mr-2 h-4 w-4" /> {t("addRule")}
                    </Button>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button onClick={handleSaveStrategy}>{tCommon("save")}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div>{tCommon("loading")}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {strategies.map((strategy) => (
              <Card key={strategy.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                  <CardTitle className="text-xl font-bold">{strategy.name}</CardTitle>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEditDialog(strategy)}>
                      <Edit className="h-4 w-4 text-gray-500" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteStrategy(strategy.id)}>
                      <Trash className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-500 mb-4 line-clamp-3">
                    {strategy.description || "Açıklama yok."}
                  </p>
                  <StrategyRulesList strategyId={strategy.id} noRulesText={t("noRules")} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StrategyRulesList({ strategyId, noRulesText }: { strategyId: string, noRulesText: string }) {
  const [rules, setRules] = useState<StrategyRule[]>([]);

  useEffect(() => {
    const fetchRules = async () => {
      const { data } = await supabase
        .from("strategy_rules")
        .select("*")
        .eq("strategy_id", strategyId)
        .order("order_index", { ascending: true });
      
      if (data) setRules(data);
    };
    fetchRules();
  }, [strategyId]);

  if (rules.length === 0) return <div className="text-xs text-gray-400 italic">{noRulesText}</div>;

  return (
    <div className="space-y-1">
      {rules.map((rule) => (
        <div key={rule.id} className="flex items-center text-sm">
          <CheckSquare className="h-3 w-3 mr-2 text-green-600" />
          <span>{rule.rule_text}</span>
        </div>
      ))}
    </div>
  );
}
