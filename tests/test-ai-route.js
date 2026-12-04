/**
 * Security contract for the public /api/ai proxy.
 *
 * These tests never hit OpenRouter: fetch is stubbed. Run with `tsx`.
 */

const { NextRequest } = require('next/server');

process.env.OPENROUTER_API_KEY = 'test-key';

const { POST } = require('../app/api/ai/route.ts');

let passed = 0;
let failed = 0;

function check(condition, name, details = '') {
  if (condition) {
    console.log(`  ✅ PASS: ${name}`);
    passed += 1;
  } else {
    console.error(`  ❌ FAIL: ${name} — ${details}`);
    failed += 1;
  }
}

function makeRequest(body, headers = {}) {
  return new NextRequest('http://localhost:3000/api/ai', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

async function main() {
  console.log('====================================================');
  console.log('  TESTING THE WAY — AI PROXY SECURITY');
  console.log('====================================================\n');

  const realFetch = global.fetch;
  const realKey = process.env.OPENROUTER_API_KEY;
  const originalSiteUrl = process.env.OPENROUTER_SITE_URL;

  try {
    delete process.env.OPENROUTER_SITE_URL;

    let res = await POST(
      makeRequest({ messages: [{ role: 'user', content: 'hi' }] }, { origin: 'https://evil.example' })
    );
    check(res.status === 403, 'rejects a cross-origin browser request', `got ${res.status}`);

    res = await POST(makeRequest({ messages: [] }, { origin: 'http://localhost:3000' }));
    check(res.status === 400, 'rejects an empty messages array', `got ${res.status}`);

    const tooMany = Array.from({ length: 51 }, (_, i) => ({ role: 'user', content: `m${i}` }));
    res = await POST(makeRequest({ messages: tooMany }, { origin: 'http://localhost:3000' }));
    check(res.status === 400, 'rejects more than 50 messages', `got ${res.status}`);

    res = await POST(
      makeRequest({ messages: [{ role: 'user', content: 'x'.repeat(100_001) }] }, { origin: 'http://localhost:3000' })
    );
    check(res.status === 413, 'rejects bodies over 100 KB', `got ${res.status}`);

    process.env.OPENROUTER_API_KEY = '';
    res = await POST(makeRequest({ messages: [{ role: 'user', content: 'hi' }] }, { origin: 'http://localhost:3000' }));
    check(res.status === 503, 'reports a missing server API key', `got ${res.status}`);
    process.env.OPENROUTER_API_KEY = realKey;

    global.fetch = async () =>
      new Response(JSON.stringify({ choices: [{ message: { content: 'ঠিক আছে' } }] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });

    res = await POST(
      makeRequest({ messages: [{ role: 'user', content: 'উদ্বৃত্ত মূল্য কী?' }] }, { origin: 'http://localhost:3000' })
    );
    check(res.status === 200, 'forwards an allowed request', `got ${res.status}`);
    const data = await res.json();
    check(data?.choices?.[0]?.message?.content === 'ঠিক আছে', 'returns the upstream answer');

    global.fetch = async () => {
      throw new Error('network blocked by test');
    };

    const ip = { origin: 'http://localhost:3000', 'x-forwarded-for': '203.0.113.77' };
    let limited = false;
    for (let i = 0; i < 21; i += 1) {
      res = await POST(makeRequest({ messages: [{ role: 'user', content: `q${i}` }] }, ip));
      if (res.status === 429) {
        limited = true;
        break;
      }
    }
    check(limited, 'rate-limits a client after 20 requests per minute');

    res = await POST(makeRequest('{not-json', { origin: 'http://localhost:3000' }));
    check(res.status === 400, 'rejects malformed JSON', `got ${res.status}`);
  } finally {
    global.fetch = realFetch;
    process.env.OPENROUTER_API_KEY = realKey;
    if (originalSiteUrl === undefined) {
      delete process.env.OPENROUTER_SITE_URL;
    } else {
      process.env.OPENROUTER_SITE_URL = originalSiteUrl;
    }
  }

  console.log(`\n====================================================`);
  console.log(`  RESULTS: ${passed} passed, ${failed} failed`);
  console.log(`====================================================`);
  if (failed > 0) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
