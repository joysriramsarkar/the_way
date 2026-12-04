import { NextRequest, NextResponse } from 'next/server';

const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

const RATE_LIMIT_WINDOW_MS = 60_000;
const configuredRateLimit = Number(process.env.AI_RATE_LIMIT_PER_MINUTE);
const RATE_LIMIT_MAX =
  Number.isFinite(configuredRateLimit) && configuredRateLimit > 0 ? configuredRateLimit : 10;
const MAX_BODY_BYTES = 100_000;
const MAX_MESSAGES = 50;
const MAX_OUTPUT_TOKENS = 2_048;

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function clientAddress(request: NextRequest): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

function takeRateLimit(key: string): boolean {
  const now = Date.now();

  // Keep the in-memory map bounded on a long-lived server process.
  if (rateBuckets.size > 1_000) {
    for (const [bucketKey, bucket] of rateBuckets) {
      if (bucket.resetAt <= now) rateBuckets.delete(bucketKey);
    }
  }

  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_LIMIT_MAX) return false;
  bucket.count += 1;
  return true;
}

function isAllowedOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  // Non-browser callers do not send Origin; they still need the other guards.
  if (!origin) return true;

  const allowed = [
    request.nextUrl.origin,
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.SITE_URL,
  ].filter((value): value is string => Boolean(value));

  try {
    const originValue = new URL(origin).origin;
    return allowed.some((value) => {
      try {
        return new URL(value).origin === originValue;
      } catch {
        return false;
      }
    });
  } catch {
    return false;
  }
}

const forwardedFields = [
  'stream',
  'max_tokens',
  'stop',
  'temperature',
  'top_p',
] as const;

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ error: 'Origin is not allowed.' }, { status: 403 });
  }
  if (!takeRateLimit(clientAddress(request))) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a minute and try again.' },
      { status: 429, headers: { 'Retry-After': '60' } },
    );
  }

  const apiKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_AI_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY is not configured on the server.' },
      { status: 503 },
    );
  }

  let input: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Request body is too large.' }, { status: 413 });
    }
    input = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  if (
    !Array.isArray(input.messages) ||
    input.messages.length === 0 ||
    input.messages.length > MAX_MESSAGES
  ) {
    return NextResponse.json(
      { error: `messages must be a non-empty array of at most ${MAX_MESSAGES} items.` },
      { status: 400 },
    );
  }

  const payload: Record<string, unknown> = {
    model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
    messages: input.messages,
  };
  for (const field of forwardedFields) {
    if (field in input) payload[field] = input[field];
  }
  if (typeof payload.max_tokens === 'number' && payload.max_tokens > MAX_OUTPUT_TOKENS) {
    payload.max_tokens = MAX_OUTPUT_TOKENS;
  }

  let upstream: Response;
  try {
    upstream = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    return NextResponse.json({ error: 'Unable to reach the Gemini API.' }, { status: 502 });
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      'Content-Type': upstream.headers.get('content-type') || 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}
