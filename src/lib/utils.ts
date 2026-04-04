import { clsx, type ClassValue } from 'clsx';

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
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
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
export function formatDate(dateString: string, locale: 'tr' | 'en' = 'tr'): string {
  const date = new Date(dateString);
  return date.toLocaleDateString(locale === 'tr' ? 'tr-TR' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Kısa tarih formatlama (gün + ay).
 */
export function formatDateShort(dateString: string, locale: 'tr' | 'en' = 'tr'): {
  day: string;
  month: string;
} {
  const date = new Date(dateString);
  return {
    day: date.getDate().toString(),
    month: date.toLocaleDateString(locale === 'tr' ? 'tr-TR' : 'en-US', { month: 'short' }),
  };
}

/**
 * Metinden slug oluşturma — Türkçe karakter desteği.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Metni belirli bir uzunlukta kırpma.
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '...';
}
