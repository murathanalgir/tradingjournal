import { type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";
import createMiddleware from "next-intl/middleware";

const intlMiddleware = createMiddleware({
  locales: ["en", "tr"],
  defaultLocale: "tr",
});

export async function middleware(request: NextRequest) {
  // 1. Supabase Session Update (Auth)
  // Bu fonksiyon response döndürür, ancak biz sadece session'ı güncellemek istiyoruz.
  // next-intl ile çakışmaması için önce auth kontrolü yapıp, sonra i18n response'unu döndüreceğiz.
  
  const response = await updateSession(request);

  // Eğer Supabase middleware redirect verdiyse (örn: login'e atıyorsa), işlemi burada kes.
  if (response.headers.get("location")) {
    return response;
  }

  // 2. next-intl Middleware (Locale Routing)
  // Auth kontrolünden geçtiyse, locale yönlendirmesini yap.
  return intlMiddleware(request);
}

export const config = {
  matcher: [
    /*
     * Aşağıdaki yollar hariç tüm requestlerde çalışsın:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};