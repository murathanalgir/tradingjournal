import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // KURAL 1: Kullanıcı giriş yapmamışsa ve korumalı sayfaya girmeye çalışıyorsa -> Login'e at
  // Helper to get path without locale
  const pathname = request.nextUrl.pathname;
  const pathWithoutLocale = pathname.replace(/^\/(en|tr)/, "") || "/";

  // KURAL 1: Kullanıcı giriş yapmamışsa ve korumalı sayfaya girmeye çalışıyorsa -> Login'e at
  if (
    !user &&
    !pathWithoutLocale.startsWith("/login") &&
    !pathWithoutLocale.startsWith("/auth") &&
    pathWithoutLocale !== "/" // Anasayfa hariç
  ) {
    const url = request.nextUrl.clone();
    // Mevcut locale'i koruyarak login'e yönlendir
    const localeMatch = pathname.match(/^\/(en|tr)/);
    const localePrefix = localeMatch ? localeMatch[0] : "";
    url.pathname = `${localePrefix}/login`;
    return NextResponse.redirect(url);
  }

  // KURAL 2: Kullanıcı ZATEN giriş yapmışsa ve Login sayfasına girmeye çalışıyorsa -> Dashboard'a at
  if (user && pathWithoutLocale.startsWith("/login")) {
    const url = request.nextUrl.clone();
    // Mevcut locale'i koruyarak dashboard'a yönlendir
    const localeMatch = pathname.match(/^\/(en|tr)/);
    const localePrefix = localeMatch ? localeMatch[0] : "";
    url.pathname = `${localePrefix}/dashboard`;
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}