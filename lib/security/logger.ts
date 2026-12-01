const REDACTED_KEYS = new Set([
  "password",
  "passwordhash",
  "token",
  "resettoken",
  "secret",
  "apikey",
  "authorization",
  "cookie",
  "privatekey",
  "clientsecret",
]);

function sanitizeLogValue(value: unknown, depth = 0): unknown {
  if (depth > 4) return "[Truncated]";
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => sanitizeLogValue(item, depth + 1));
  }
  if (typeof value === "object") {
    const output: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (REDACTED_KEYS.has(k.toLowerCase())) {
        output[k] = "[REDACTED]";
      } else {
        output[k] = sanitizeLogValue(v, depth + 1);
      }
    }
    return output;
  }
  return value;
}

export const logger = {
  info(event: string, meta?: Record<string, unknown>) {
    console.info(
      JSON.stringify({
        level: "info",
        timestamp: new Date().toISOString(),
        event,
        meta: meta ? sanitizeLogValue(meta) : undefined,
      })
    );
  },
  warn(event: string, meta?: Record<string, unknown>) {
    console.warn(
      JSON.stringify({
        level: "warn",
        timestamp: new Date().toISOString(),
        event,
        meta: meta ? sanitizeLogValue(meta) : undefined,
      })
    );
  },
  error(event: string, err?: unknown, meta?: Record<string, unknown>) {
    const errMsg = err instanceof Error ? err.message : String(err ?? "");
    console.error(
      JSON.stringify({
        level: "error",
        timestamp: new Date().toISOString(),
        event,
        error: errMsg,
        meta: meta ? sanitizeLogValue(meta) : undefined,
      })
    );
  },
};
