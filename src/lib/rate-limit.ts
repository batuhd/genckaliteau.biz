/**
 * IP bazlı rate limiter — in-memory Map ile.
 * Not: Production'da Upstash Redis ile değiştirilmeli (serverless'da in-memory sıfırlanır).
 */

const attempts = new Map<string, { count: number; resetAt: number }>();

/**
 * Rate limit kontrolü.
 * @param ip - İstemci IP adresi
 * @param max - İzin verilen maksimum deneme sayısı (varsayılan: 5)
 * @param windowMs - Pencere süresi (varsayılan: 15 dakika)
 * @returns true → izin verildi, false → limit aşıldı
 */
export function checkRateLimit(
  ip: string,
  max: number = 5,
  windowMs: number = 15 * 60 * 1000
): boolean {
  const now = Date.now();
  const record = attempts.get(ip);

  if (!record || now > record.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (record.count >= max) return false;
  record.count++;
  return true;
}

/**
 * Belirli bir IP'nin rate limit kaydını temizler.
 */
export function resetRateLimit(ip: string): void {
  attempts.delete(ip);
}
