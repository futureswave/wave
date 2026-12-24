// Request limits, counted in two places:
//  - in this server's memory: free, stops a burst before it reaches the database
//  - in the database (rate_limit_hit): shared by every server, so the limit holds
//    however many of them are running
// If the database cannot answer, the memory limit still applies.

import { createHash } from "crypto";
import { createServiceClient } from "@/lib/supabase";

type Bucket = { count: number; resetAt: number };

const stores = new Map<string, Map<string, Bucket>>();

function getStore(namespace: string): Map<string, Bucket> {
  let store = stores.get(namespace);
  if (!store) {
    store = new Map();
    stores.set(namespace, store);
  }
  return store;
}

export interface RateLimitOptions {
  /** Logical bucket name, e.g. "apply", "admin-login". */
  namespace: string;
  /** Max requests allowed within the window. */
  max: number;
  /** Window length in milliseconds. */
  windowMs: number;
}

/** Limit within this server only. For busy read-only endpoints, where a database write per request costs more than it protects. */
export function memoryRateLimit(key: string, { namespace, max, windowMs }: RateLimitOptions): boolean {
  const store = getStore(namespace);
  const now = Date.now();
  const entry = store.get(key);
  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count++;
  return true;
}

/** Returns true if the request is allowed, false if the limit is exceeded. */
export async function rateLimit(key: string, options: RateLimitOptions): Promise<boolean> {
  if (!memoryRateLimit(key, options)) return false;
  const { namespace, max, windowMs } = options;
  try {
    const { data, error } = await createServiceClient().rpc("rate_limit_hit", {
      p_key: createHash("sha256").update(`${namespace}:${key}`).digest("hex"),
      p_max: max,
      p_window_ms: windowMs,
    });
    if (error) throw error;
    return data !== false;
  } catch (e) {
    console.error("rate limit store:", namespace, e);
    return true;
  }
}

/** Best-effort client IP from proxy headers. */
export function getClientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}
