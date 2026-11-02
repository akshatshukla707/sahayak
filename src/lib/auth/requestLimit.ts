const attempts = new Map<string, { count: number; reset: number }>();
// Single-process limiter for the local JSON-store deployment.
export function allowRequest(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  for (const [k,v] of attempts) if (v.reset < now) attempts.delete(k);
  const entry = attempts.get(key) || { count: 0, reset: now + windowMs };
  entry.count++; attempts.set(key, entry);
  return entry.count <= limit;
}
