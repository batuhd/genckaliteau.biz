import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Supabase yapılandırılmamışsa middleware'i atla
  if (!supabaseUrl || !supabaseAnonKey) {
    console.log('Supabase not configured, skipping auth proxy');
    return response;
  }

  try {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({
            request: { headers: request.headers },
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    // Auth session yenileme
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { pathname } = request.nextUrl;

    console.log('Proxy auth check:', pathname, user ? 'User found' : 'No user');

    // Admin rotaları koruma (giriş sayfası hariç)
    if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/giris')) {
      if (!user) {
        console.log('Redirecting to login - no user');
        const loginUrl = new URL('/admin/giris', request.url);
        return NextResponse.redirect(loginUrl);
      }
    }

    // Giriş yapmış kullanıcıyı admin/giris'ten yönlendir
    if (pathname === '/admin/giris' && user) {
      console.log('Redirecting to admin - user already logged in');
      const adminUrl = new URL('/admin', request.url);
      return NextResponse.redirect(adminUrl);
    }
  } catch (error) {
    console.error('Proxy error:', error);
    // Hata durumunda request'i engelleme
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Aşağıdakiler hariç tüm rotalar:
     * - _next/static (statik dosyalar)
     * - _next/image (görsel optimizasyon)
     * - favicon.ico, manifest, vs.
     * - public klasörü (images, fonts)
     */
    '/((?!_next/static|_next/image|favicon.ico|images/|fonts/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
