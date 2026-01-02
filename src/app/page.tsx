import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, Lock, Zap } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-gray-950">
      
      {/* --- HEADER / NAVBAR --- */}
      <header className="px-6 h-16 flex items-center justify-between border-b bg-white/50 backdrop-blur-sm dark:bg-gray-950/50 sticky top-0 z-50">
        <div className="flex items-center gap-2 font-bold text-xl">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <BarChart3 className="w-5 h-5" />
          </div>
          <span>TradeJournal</span>
        </div>
        <nav className="flex gap-4">
          <Link href="/login">
            <Button variant="ghost">Giriş Yap</Button>
          </Link>
          <Link href="/login">
            <Button>Ücretsiz Başla</Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        
        {/* --- HERO SECTION --- */}
        <section className="py-24 px-6 text-center space-y-8 max-w-4xl mx-auto">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">
              Ticaretinizi <span className="text-blue-600">Şansa</span> Bırakmayın.
            </h1>
            <p className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Tüm borsa ve kripto işlemlerinizi tek bir yerden takip edin. 
              Kâr/Zarar analizi yapın, hatalarınızdan ders çıkarın ve profesyonel bir trader olun.
            </p>
          </div>
          
          <div className="flex items-center justify-center gap-4">
            <Link href="/login">
              <Button size="lg" className="h-12 px-8 text-lg">
                Hemen Başla <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="#features">
              <Button variant="outline" size="lg" className="h-12 px-8 text-lg">
                Özellikleri Keşfet
              </Button>
            </Link>
          </div>

          {/* Dashboard Önizleme (Görsel Efekt) */}
          <div className="mt-12 p-2 rounded-xl bg-gradient-to-tr from-blue-500 to-purple-500 shadow-2xl">
            <div className="rounded-lg bg-gray-50 dark:bg-gray-900 p-4 md:p-8 overflow-hidden aspect-video flex items-center justify-center text-gray-400">
              <div className="text-center space-y-2">
                <BarChart3 className="w-16 h-16 mx-auto opacity-50" />
                <p>Dashboard Ekran Görüntüsü Gelecek</p>
              </div>
            </div>
          </div>
        </section>

        {/* --- ÖZELLİKLER (FEATURES) --- */}
        <section id="features" className="py-24 px-6 bg-gray-50 dark:bg-gray-900">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold">Neden TradeJournal?</h2>
              <p className="text-gray-500 mt-2">Sizi Excel tablolarıyla uğraşmaktan kurtarıyoruz.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Özellik 1 */}
              <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-4 text-blue-600 dark:text-blue-300">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">Hızlı Veri Girişi</h3>
                <p className="text-gray-500 dark:text-gray-400">
                  İşlemlerinizi saniyeler içinde kaydedin. Otomatik hesaplamalarla vakit kaybetmeyin.
                </p>
              </div>

              {/* Özellik 2 */}
              <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mb-4 text-green-600 dark:text-green-300">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">Gelişmiş Analizler</h3>
                <p className="text-gray-500 dark:text-gray-400">
                  Kümülatif büyüme grafiği ve Win/Loss oranlarıyla performansınızı görselleştirin.
                </p>
              </div>

              {/* Özellik 3 */}
              <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mb-4 text-purple-600 dark:text-purple-300">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">%100 Güvenli</h3>
                <p className="text-gray-500 dark:text-gray-400">
                  Verileriniz Supabase altyapısıyla şifreli ve güvende. Sadece siz erişebilirsiniz.
                </p>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* --- FOOTER --- */}
      <footer className="py-8 text-center text-sm text-gray-500 border-t bg-white dark:bg-gray-950">
        <p>&copy; 2024 TradeJournal. Tüm hakları saklıdır.</p>
      </footer>

    </div>
  );
}