/**
 * In-memory sliding-window rate limiter.
 * Each instance tracks a separate bucket (e.g. leads, claims).
 * On Vercel serverless this resets per cold-start, which is acceptable —
 * it still protects against sustained abuse within a single instance.
 */

interface Entry {
  timestamps: number[];
}

export class RateLimiter {
  private store = new Map<string, Entry>();
  private readonly windowMs: number;
  private readonly maxRequests: number;

  constructor(opts: { windowMs: number; maxRequests: number }) {
    this.windowMs = opts.windowMs;
    this.maxRequests = opts.maxRequests;
  }

  /** Returns true if the key is rate-limited (should be blocked). */
  check(key: string): boolean {
    const now = Date.now();
    const entry = this.store.get(key);

    if (!entry) {
      this.store.set(key, { timestamps: [now] });
      return false;
    }

    // Slide window: keep only timestamps within the window
    entry.timestamps = entry.timestamps.filter((t) => now - t < this.windowMs);

    if (entry.timestamps.length >= this.maxRequests) {
      return true; // blocked
    }

    entry.timestamps.push(now);
    return false;
  }

  /** Periodic cleanup to prevent memory leak on long-running instances. */
  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.store) {
      entry.timestamps = entry.timestamps.filter((t) => now - t < this.windowMs);
      if (entry.timestamps.length === 0) {
        this.store.delete(key);
      }
    }
  }
}

// --- Shared instances ---

/** Lead creation: 5 per IP per 10 minutes */
export const leadCreateLimiter = new RateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 5,
});

/** Lead update: 30 per IP per 10 minutes (multi-step saves) */
export const leadUpdateLimiter = new RateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 30,
});

/** Claim attempts: 10 per IP per 15 minutes */
export const claimLimiter = new RateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 10,
});

/** Track events: 60 per IP per minute */
export const trackLimiter = new RateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 60,
});

/** Device fingerprint: 2 leads per fingerprint per hour */
export const fingerprintLimiter = new RateLimiter({
  windowMs: 60 * 60 * 1000,
  maxRequests: 2,
});

/** Public read endpoints: 30 per IP per minute */
export const publicReadLimiter = new RateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 30,
});

/** Admin payment recording: 30 per IP per minute */
export const paymentLimiter = new RateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 30,
});

/** Extract client IP from request headers (works on Vercel + proxies). */
export function getClientIP(request: Request): string {
  // Prefer x-real-ip: Vercel sets it to the true client IP and it cannot be spoofed.
  // x-forwarded-for can be faked by the client via a custom header.
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "unknown";
}

// Cleanup every 5 minutes
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    leadCreateLimiter.cleanup();
    leadUpdateLimiter.cleanup();
    claimLimiter.cleanup();
    trackLimiter.cleanup();
    fingerprintLimiter.cleanup();
    publicReadLimiter.cleanup();
  }, 5 * 60 * 1000);
}
