import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ═══════════════════════════════════════
  // 1. BAKIM MODU KONTROLÜ (Public sayfalar)
  // ═══════════════════════════════════════
  if (
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/erisim-engellendi") &&
    !pathname.startsWith("/_next") &&
    !pathname.startsWith("/api") &&
    !pathname.includes(".")
  ) {
    try {
      const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          cookies: {
            get(name: string) {
              return request.cookies.get(name)?.value;
            },
          },
        },
      );

      const { data } = await supabase
        .from("global_settings")
        .select("setting_value")
        .eq("setting_key", "maintenance_mode")
        .single();

      if (data?.setting_value === true) {
        return NextResponse.redirect(
          new URL("/erisim-engellendi", request.url),
        );
      }
    } catch {
      // Hata durumunda siteyi açık tut
    }
  }

  // ═══════════════════════════════════════
  // 2. ADMIN ROUTE KORUMASI
  // ═══════════════════════════════════════
  // Admin route'ları kontrol et (giris hariç)
  if (
    pathname.startsWith("/admin/") &&
    !pathname.startsWith("/admin/giris")
  ) {
    // Supabase server client oluştur
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return request.cookies.get(name)?.value;
          },
        },
      },
    );

    // Kullanıcı oturumunu kontrol et
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    // Kullanıcı yoksa login sayfasına yönlendir
    if (error || !user) {
      const loginUrl = new URL("/admin/giris", request.url);
      // Orijinal URL'i redirect parametresi olarak ekle
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Admin kontrolü - veritabanındaki admin_users tablosundan kontrol et
    const { data: adminUser, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError || !adminUser) {
      // Yetkisiz erişim - login sayfasına yönlendir
      const loginUrl = new URL("/admin/giris", request.url);
      loginUrl.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(loginUrl);
    }
  }

  // Login sayfasına giriş yapmış kullanıcıyı admin'e yönlendir
  if (pathname === "/admin/giris") {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return request.cookies.get(name)?.value;
          },
        },
      },
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Kullanıcı giriş yapmışsa ve admin ise admin'e yönlendir
    if (user) {
      // Admin kontrolü
      const { data: adminUser } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (adminUser) {
        const redirectTo =
          request.nextUrl.searchParams.get("redirect") || "/admin";
        // Open redirect koruması: sadece relative path kabul et
        const safeRedirect =
          redirectTo.startsWith("/") && !redirectTo.startsWith("//")
            ? redirectTo
            : "/admin";
        return NextResponse.redirect(new URL(safeRedirect, request.url));
      }
      // Admin değilse login sayfasında kal (yetkisiz)
    }
  }

  return NextResponse.next();
}

// Middleware'in çalışacağı route'lar
export const config = {
  matcher: [
    "/admin/:path*",
    // Public sayfalar için bakım modu kontrolü
    "/((?!_next/static|_next/image|favicon.ico|images|fonts|robots.txt|sitemap.xml).*)",
  ],
};
