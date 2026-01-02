"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { BarChart3, BookOpen, ScrollText, CheckCircle2 } from "lucide-react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function LandingPage() {
  const t = useTranslations("Landing");
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 py-4 sm:px-8">
          <div className="flex gap-2 items-center font-bold text-xl">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <BarChart3 className="w-5 h-5" />
            </div>
            <span>TradeJournal</span>
          </div>
          <div className="flex gap-4 items-center">
             {/* Language Switcher hidden on mobile if needed, or kept small */}
            <LanguageSwitcher />
            {session ? (
              <Link href="/dashboard">
                <Button variant="default">{t("ctaDashboard")}</Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button variant="ghost">{t("ctaLogin")}</Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="space-y-6 pb-8 pt-6 md:pb-12 md:pt-10 lg:py-32">
        <div className="container mx-auto flex max-w-[64rem] flex-col items-center gap-4 text-center px-4">
          <h1 className="font-heading text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-foreground to-muted-foreground pb-2">
            {t("heroTitle")}
          </h1>
          <p className="max-w-[42rem] leading-normal text-muted-foreground sm:text-xl sm:leading-8">
            {t("heroSubtitle")}
          </p>
          <div className="space-x-4">
            {session ? (
              <Link href="/dashboard">
                <Button size="lg" className="h-11 px-8 rounded-full text-lg">
                  {t("ctaDashboard")}
                </Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button size="lg" className="h-11 px-8 rounded-full text-lg">
                  {t("ctaStart")}
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="container mx-auto space-y-6 bg-slate-50 dark:bg-slate-900/50 py-8 md:py-12 lg:py-24 rounded-3xl my-8 px-6">
        <div className="mx-auto grid justify-center gap-4 sm:grid-cols-2 md:max-w-[64rem] md:grid-cols-3">
          
          {/* Feature 1 */}
          <div className="relative overflow-hidden rounded-lg border bg-background p-2">
            <div className="flex h-[180px] flex-col justify-between rounded-md p-6">
              <BookOpen className="h-12 w-12 text-blue-500" />
              <div className="space-y-2">
                <h3 className="font-bold">{t("feature1Title")}</h3>
                <p className="text-sm text-muted-foreground">
                  {t("feature1Desc")}
                </p>
              </div>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="relative overflow-hidden rounded-lg border bg-background p-2">
            <div className="flex h-[180px] flex-col justify-between rounded-md p-6">
              <BarChart3 className="h-12 w-12 text-green-500" />
              <div className="space-y-2">
                <h3 className="font-bold">{t("feature2Title")}</h3>
                <p className="text-sm text-muted-foreground">
                  {t("feature2Desc")}
                </p>
              </div>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="relative overflow-hidden rounded-lg border bg-background p-2">
            <div className="flex h-[180px] flex-col justify-between rounded-md p-6">
              <ScrollText className="h-12 w-12 text-purple-500" />
              <div className="space-y-2">
                <h3 className="font-bold">{t("feature3Title")}</h3>
                <p className="text-sm text-muted-foreground">
                  {t("feature3Desc")}
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="mt-auto py-6 md:px-8 md:py-0">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row px-4">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            &copy; {new Date().getFullYear()} TradeJournal. {t("footerRights")}
          </p>
        </div>
      </footer>
    </div>
  );
}
