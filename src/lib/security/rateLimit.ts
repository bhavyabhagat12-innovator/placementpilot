interface IpBucket {
  timestamps: number[];
}

const ipBuckets = new Map<string, IpBucket>();
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_IP = 20;

let dailyCount = 0;
let dailyResetDate = new Date().toISOString().slice(0, 10);

function getDailyCap(): number {
  const parsed = Number(process.env.DAILY_LLM_CALL_CAP);
  if (Number.isFinite(parsed) && parsed > 0) return Math.floor(parsed);
  return 200;
}

function maybeResetDailyCounter(): void {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== dailyResetDate) {
    dailyCount = 0;
    dailyResetDate = today;
  }
}

export interface RateLimitDecision {
  allowed: boolean;
  reason?: "ip_rate_limit" | "daily_cap";
  retryAfterSeconds?: number;
  remainingDailyCalls: number;
}

/**
 * Checks per-IP sliding-window rate limit and global daily LLM call cap.
 * Increments counters only when allowed.
 */
export function checkAndConsumeRateLimit(ip: string): RateLimitDecision {
  maybeResetDailyCounter();
  const cap = getDailyCap();

  if (dailyCount >= cap) {
    return {
      allowed: false,
      reason: "daily_cap",
      retryAfterSeconds: 3600,
      remainingDailyCalls: 0,
    };
  }

  const now = Date.now();
  const key = ip || "unknown";
  const bucket = ipBuckets.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < WINDOW_MS);

  if (bucket.timestamps.length >= MAX_REQUESTS_PER_IP) {
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((WINDOW_MS - (now - oldest)) / 1000)
    );
    ipBuckets.set(key, bucket);
    return {
      allowed: false,
      reason: "ip_rate_limit",
      retryAfterSeconds,
      remainingDailyCalls: Math.max(0, cap - dailyCount),
    };
  }

  bucket.timestamps.push(now);
  ipBuckets.set(key, bucket);
  dailyCount += 1;

  return {
    allowed: true,
    remainingDailyCalls: Math.max(0, cap - dailyCount),
  };
}

/**
 * Test helper to reset in-memory rate limit state.
 */
export function resetRateLimitsForTest(): void {
  ipBuckets.clear();
  dailyCount = 0;
  dailyResetDate = new Date().toISOString().slice(0, 10);
}
