import { clsx, type ClassValue } from "clsx";

/**
 * Birden fazla className'i birleştirmek için yardımcı fonksiyon.
 * clsx ile conditional class oluşturma.
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * URL'nin güvenli olup olmadığını kontrol eder.
 * Sadece http:// ve https:// ile başlayan URL'lere izin verir.
 */
export function sanitizeUrl(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Tarih formatlama — Türkçe ve İngilizce desteği.
 */
export function formatDate(
  dateString: string,
  locale: "tr" | "en" = "tr",
): string {
  const date = new Date(dateString);
  return date.toLocaleDateString(locale === "tr" ? "tr-TR" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Güvenilir client IP adresini header'lardan çıkarır.
 * Cloudflare, Vercel ve proxy ortamlarında güvenli IP alımı.
 * x-forwarded-for sahte olabilir, önce güvenilir header'lar kontrol edilir.
 */
export function getClientIP(headersList: Headers): string {
  // 1. Cloudflare gerçek IP (en güvenilir)
  const cfConnectingIP = headersList.get("cf-connecting-ip");
  if (cfConnectingIP) return cfConnectingIP;

  // 2. Vercel/Vercel Edge gerçek IP
  const xRealIP = headersList.get("x-real-ip");
  if (xRealIP) return xRealIP;

  // 3. x-forwarded-for (proxy zincirinin ilk IP'si - en yakın proxy)
  // Format: "client, proxy1, proxy2" - ilk değer gerçek client IP'sidir
  const forwardedFor = headersList.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIP = forwardedFor.split(",")[0].trim();
    if (firstIP && firstIP !== "unknown") return firstIP;
  }

  // 4. Fallback
  return "unknown";
}
