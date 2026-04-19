import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIP } from "@/lib/utils";
import { headers } from "next/headers";

export async function POST(request: Request) {
  try {
    // Rate limiting - IP bazlı (güvenilir IP extraction)
    const headersList = await headers();
    const ip = getClientIP(headersList);

    // Rate limiting - 10 deneme / 5 dakika (production only)
    if (process.env.NODE_ENV !== "development") {
      const rateLimitResult = await checkRateLimit(ip, 10, 5 * 60 * 1000);
      if (!rateLimitResult.allowed) {
        return NextResponse.json(
          {
            success: false,
            error: "Çok fazla deneme. 5 dakika sonra tekrar deneyin.",
          },
          { status: 429 },
        );
      }
    }

    const { token } = await request.json();

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Token gerekli" },
        { status: 400 },
      );
    }

    const secretKey =
      process.env.TURNSTILE_SECRET_KEY ||
      process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY;

    if (!secretKey) {
      // Development mode - skip verification
      if (process.env.NODE_ENV === "development") {
        return NextResponse.json({ success: true });
      }
      return NextResponse.json(
        { success: false, error: "Turnstile yapılandırılmamış" },
        { status: 500 },
      );
    }

    const verifyUrl =
      "https://challenges.cloudflare.com/turnstile/v0/siteverify";

    const response = await fetch(verifyUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        secret: secretKey,
        response: token,
      }),
    });

    const data = await response.json();

    return NextResponse.json({
      success: data.success,
      error: data["error-codes"]?.[0],
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Doğrulama hatası" },
      { status: 500 },
    );
  }
}
