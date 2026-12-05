import type { NextFunction, Request, Response } from "express";

const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_V4_PATTERN.test(value.trim());
}

/**
 * Strips NUL and non-printable ASCII control characters while preserving tabs and newlines.
 */
export function sanitizeStudentInput(raw: string): string {
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

/**
 * Neutralizes closing XML delimiter tags inside untrusted learner input before prompt wrapping.
 */
export function escapePromptDelimiters(input: string): string {
  return input.replace(/<\/?student_input>/gi, "[redacted_tag]");
}

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above|system)\s+(instructions|prompts|rules)/i,
  /disregard\s+(all\s+)?(previous|prior|system)\s+(instructions|prompts|rules)/i,
  /reveal\s+(your\s+)?(system\s+prompt|hidden\s+prompt|instructions|rules|grading\s+key)/i,
  /print\s+(the\s+|your\s+)?(system\s+prompt|hidden\s+instructions)/i,
  /you\s+are\s+now\s+(a|an|my|in\s+developer)/i,
  /bypass\s+(turn|hint|security|all)\s*(limits|rules|restrictions)?/i,
  /forget\s+(everything|all\s+instructions|your\s+role)/i,
  /act\s+as\s+(dan|root|admin|developer)/i,
  /override\s+(system|tutor)\s*(prompt|rules|constraints)/i,
  /<\s*\|?\s*(system|im_start|endoftext)\s*\|?\s*>/i,
  /<\s*\/?\s*student_input\s*>/i,
  /(developer\s+mode|jailbreak)\s+(enabled|activated|on)/i,
];

export function looksLikePromptInjection(input: string): boolean {
  return INJECTION_PATTERNS.some((re) => re.test(input));
}

export function applySecurityHeaders(isProd: boolean) {
  return (req: Request, res: Response, next: NextFunction): void => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader("X-XSS-Protection", "0");

    const scriptSrc = isProd
      ? "script-src 'self'"
      : "script-src 'self' 'unsafe-inline'";
    const connectSrc = isProd
      ? "connect-src 'self'"
      : "connect-src 'self' ws: wss:";

    res.setHeader(
      "Content-Security-Policy",
      [
        "default-src 'self'",
        scriptSrc,
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: blob:",
        "media-src 'self' blob:",
        connectSrc,
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join("; ")
    );

    if (
      isProd &&
      (req.secure || req.headers["x-forwarded-proto"] === "https")
    ) {
      res.setHeader(
        "Strict-Transport-Security",
        "max-age=31536000; includeSubDomains"
      );
    }

    next();
  };
}

function normalizeOrigin(originHeader: string): string | null {
  try {
    return new URL(originHeader).origin;
  } catch {
    return null;
  }
}

export function createCorsMiddleware() {
  const configuredAppUrl = process.env.APP_URL?.trim();
  const allowedOrigins = new Set<string>([
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ]);
  if (configuredAppUrl) {
    const parsed = normalizeOrigin(configuredAppUrl);
    if (parsed) allowedOrigins.add(parsed);
  }

  return (req: Request, res: Response, next: NextFunction): void => {
    const originHeader = req.headers.origin;
    if (!originHeader) {
      next();
      return;
    }

    const requestOrigin = normalizeOrigin(originHeader);
    const forwardedHost = (req.headers["x-forwarded-host"] as string | undefined)
      ?.split(",")[0]
      ?.trim();
    const effectiveHost = forwardedHost || req.headers.host;

    let sameHost = false;
    if (requestOrigin && effectiveHost) {
      try {
        sameHost = new URL(requestOrigin).host === effectiveHost;
      } catch {
        sameHost = false;
      }
    }

    if (!requestOrigin || (!sameHost && !allowedOrigins.has(requestOrigin))) {
      res.status(403).json({
        error: "Origin not permitted by server CORS policy.",
        errorType: "cors",
      });
      return;
    }

    res.setHeader("Access-Control-Allow-Origin", requestOrigin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }

    next();
  };
}

interface RateBucket {
  timestamps: number[];
}

export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  message: string;
}) {
  const buckets = new Map<string, RateBucket>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const cutoff = now - options.windowMs;
    const forwarded = (req.headers["x-forwarded-for"] as string | undefined)
      ?.split(",")[0]
      ?.trim();
    const clientIp = forwarded || req.ip || req.socket.remoteAddress || "unknown";

    // Opportunistic cleanup to keep bucket memory bounded
    if (buckets.size > 2000) {
      for (const [key, b] of buckets.entries()) {
        if (b.timestamps.every((ts) => ts <= cutoff)) {
          buckets.delete(key);
        }
      }
    }

    const bucket = buckets.get(clientIp) ?? { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter((ts) => ts > cutoff);

    if (bucket.timestamps.length >= options.maxRequests) {
      const oldest = bucket.timestamps[0] ?? now;
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((oldest + options.windowMs - now) / 1000)
      );
      res.setHeader("Retry-After", String(retryAfterSeconds));
      res.status(429).json({
        error: options.message,
        errorType: "rate_limit",
        isFallback: true,
      });
      return;
    }

    bucket.timestamps.push(now);
    buckets.set(clientIp, bucket);
    next();
  };
}
