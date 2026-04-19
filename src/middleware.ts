import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  // Admin route'ları kontrol et (giris hariç)
  if (
    request.nextUrl.pathname.startsWith("/admin/") &&
    !request.nextUrl.pathname.startsWith("/admin/giris")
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
      loginUrl.searchParams.set("redirect", request.nextUrl.pathname);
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
  if (request.nextUrl.pathname === "/admin/giris") {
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
  matcher: ["/admin/:path*"],
};
