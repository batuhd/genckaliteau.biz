import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/**
 * Rate limiter - Upstash Redis ile production, in-memory Map ile development.
 * Production'da UPSTASH_REDIS_REST_URL ve UPSTASH_REDIS_REST_TOKEN gerekli.
 */

// In-memory Map - development veya Redis olmadan çalıştığında
const attempts = new Map<string, { count: number; resetAt: number }>();

// Redis client - sadece env var'lar varsa oluştur
const redis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  ? Redis.fromEnv()
  : null;

// Ratelimit instance - daha tolerant limitler
const ratelimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, "5 m"), // 10 deneme / 5 dakika
      analytics: true,
    })
  : null;

/**
 * Rate limit kontrolü.
 * @param identifier - IP adresi veya kullanıcı ID'si
 * @param max - İzin verilen maksimum deneme sayısı (varsayılan: 5)
 * @param windowMs - Pencere süresi (varsayılan: 15 dakika)
 * @returns { allowed: boolean, remaining: number, reset: number }
 */
export async function checkRateLimit(
  identifier: string,
  max: number = 5,
  windowMs: number = 15 * 60 * 1000
): Promise<{ allowed: boolean; remaining: number; reset: number }> {
  // Redis varsa kullan
  if (ratelimit) {
    const { success, remaining, reset } = await ratelimit.limit(identifier);
    return {
      allowed: success,
      remaining,
      reset: reset,
    };
  }

  // Fallback: In-memory Map
  const now = Date.now();
  const record = attempts.get(identifier);

  if (!record || now > record.resetAt) {
    attempts.set(identifier, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: max - 1, reset: now + windowMs };
  }

  if (record.count >= max) {
    return { allowed: false, remaining: 0, reset: record.resetAt };
  }

  record.count++;
  return { allowed: true, remaining: max - record.count, reset: record.resetAt };
}

/**
 * Belirli bir identifier'ın rate limit kaydını temizler.
 */
export async function resetRateLimit(identifier: string): Promise<void> {
  if (redis) {
    await redis.del(`ratelimit:${identifier}`);
  } else {
    attempts.delete(identifier);
  }
}

/**
 * Belirli bir identifier'ın kalan deneme sayısını döndürür.
 */
export async function getRemainingAttempts(
  identifier: string,
  max: number = 5
): Promise<number> {
  if (ratelimit) {
    // Redis'ten doğrudan okuma yapılamıyor, limit sonucundan hesapla
    const { remaining } = await ratelimit.limit(identifier);
    return remaining;
  }

  const record = attempts.get(identifier);
  if (!record || Date.now() > record.resetAt) return max;
  return Math.max(0, max - record.count);
}
