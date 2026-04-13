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
