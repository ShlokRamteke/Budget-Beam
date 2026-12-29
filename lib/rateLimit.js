// shortcut: in-memory per-instance window; move to Upstash/Vercel KV for strict global limits across serverless instances
const buckets = new Map();
const MAX_KEYS = 5000;

export function checkRateLimit(key, { limit = 20, windowMs = 60_000, now = Date.now() } = {}) {
  const cutoff = now - windowMs;
  const recent = (buckets.get(key) || []).filter((ts) => ts > cutoff);

  if (recent.length >= limit) {
    buckets.set(key, recent);
    const retryAfterSeconds = Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000));
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  buckets.set(key, recent);

  // Keep memory bounded if many distinct keys accumulate
  if (buckets.size > MAX_KEYS) {
    for (const [k, timestamps] of buckets) {
      if (!timestamps.length || timestamps[timestamps.length - 1] <= cutoff) {
        buckets.delete(k);
      }
      if (buckets.size <= MAX_KEYS) break;
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}
