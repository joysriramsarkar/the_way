#!/usr/bin/env node
/**
 * Generate long-form Bengali Marxist news analyses with Google Gemini.
 *
 * Usage:
 *   node scripts/generate-news.mjs --limit 3
 *   node scripts/generate-news.mjs --slug 2026-01-03-us-captures-maduro
 *
 * Reads scripts/news-topics.json and writes data/news/2026/<slug>.json.
 * Requires GEMINI_API_KEY in the environment or .env / .env.local.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TOPICS_PATH = path.join(ROOT, 'scripts', 'news-topics.json');
const OUT_DIR = path.join(ROOT, 'data', 'news', '2026');
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

const SECTION_PLAN = [
  { key: 'outline', heading: 'ঘটনার রূপরেখা ও ঐতিহাসিক প্রেক্ষাপট', words: 950 },
  { key: 'economy', heading: 'রাজনৈতিক অর্থনীতি: পুঁজি, শ্রেণি ও রাষ্ট্র', words: 1050 },
  { key: 'imperialism', heading: 'সাম্রাজ্যবাদ, ভূ-রাজনীতি ও আন্তর্জাতিক শ্রেণিসম্পর্ক', words: 1050 },
  { key: 'class', heading: 'শ্রেণিসংগ্রাম, শ্রমিক-কৃষক ও সামাজিক প্রতিক্রিয়া', words: 1050 },
  { key: 'contradictions', heading: 'দ্বন্দ্ব, সীমাবদ্ধতা ও বিপ্লবী সম্ভাবনা', words: 950 },
  { key: 'conclusion', heading: 'উপসংহার: কী শিখতে হবে, কী করতে হবে', words: 600 },
];

function loadEnv() {
  for (const file of ['.env.local', '.env']) {
    const full = path.join(ROOT, file);
    if (!fs.existsSync(full)) continue;
    for (const line of fs.readFileSync(full, 'utf8').split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!match) continue;
      const key = match[1];
      let value = match[2].trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = value;
    }
  }
}

function parseArgs(argv) {
  const args = { limit: 1, force: false, slug: null, model: null };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--limit') args.limit = Number(argv[++i]) || 1;
    else if (argv[i] === '--slug') args.slug = argv[++i];
    else if (argv[i] === '--force') args.force = true;
    else if (argv[i] === '--model') args.model = argv[++i];
  }
  return args;
}

function wordCount(text) {
  return text.split(/\s+/).filter(Boolean).length;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGemini({ apiKey, model, system, prompt, maxTokens = 3200 }) {
  let lastError;
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    try {
      const res = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: prompt },
          ],
          temperature: 0.55,
          max_tokens: maxTokens,
        }),
      });

      const raw = await res.text();
      if (!res.ok) {
        const retryAfter = Number(res.headers.get('retry-after')) || 0;
        const wait = retryAfter > 0 ? retryAfter * 1000 : Math.min(90_000, 5_000 * attempt * attempt);
        lastError = new Error(`Gemini ${res.status}: ${raw.slice(0, 500)}`);
        if (res.status === 429 || res.status >= 500) {
          console.log(`  … ${res.status}, ${Math.round(wait / 1000)}s অপেক্ষা (চেষ্টা ${attempt}/6)`);
          await sleep(wait);
          continue;
        }
        throw lastError;
      }

      const data = JSON.parse(raw);
      const content = data?.choices?.[0]?.message?.content;
      if (typeof content !== 'string' || !content.trim()) {
        throw new Error('Gemini returned an empty message');
      }
      return content.trim();
    } catch (error) {
      lastError = error;
      if (attempt === 6) break;
      await sleep(Math.min(60_000, 3_000 * attempt * attempt));
    }
  }
  throw lastError;
}

function buildPrompt(topic, section, previous) {
  const earlier = previous.length
    ? `\n\nআগের অংশগুলোর সারসংক্ষেপ (পুনরাবৃত্তি করবে না):\n${previous
        .map((part) => `- ${part.heading}: ${part.paragraphs.join(' ').slice(0, 350)}…`)
        .join('\n')}`
    : '';

  return `ঘটনা: ${topic.title}
তারিখ: ${topic.date}
অঞ্চল: ${topic.region}
যাচাইযোগ্য তথ্য: ${topic.facts}

লেখার ধরন: দ্য ওয়ে পোর্টালের জন্য মার্কসীয়-লেনিনীয় বিশ্লেষণমূলক প্রবন্ধ।
লক্ষ্য পাঠক: বাংলাভাষী শ্রমিক, শিক্ষার্থী ও সংগঠক।

এখন লিখবে এই অংশটি: **${section.heading}**
- প্রায় ${section.words} শব্দ (বাংলা), অনুচ্ছেদে বিভক্ত।
- ঘটনার তথ্যকে কেন্দ্র করে শ্রেণি, পুঁজি, রাষ্ট্র, সাম্রাজ্যবাদ ও শ্রম-সম্পর্ক বিশ্লেষণ করবে।
- যেখানে তথ্য অনিশ্চিত, সেখানে "যাচাই প্রয়োজন" বলবে; বানিয়ে পরিসংখ্যান দেবে না।
- কোনো ব্যক্তিগত তথ্য, ঘৃণা বা অসমর্থিত অভিযোগ নয়।
- শিরোনাম ছাড়া শুধু অনুচ্ছেদগুলো দাও; Markdown হেডিং ব্যবহার করবে না।${earlier}`;
}

async function generateArticle(topic, { apiKey, model }) {
  console.log(`\n▶ ${topic.slug}`);
  console.log(`  ${topic.title}`);

  const sections = [];
  for (const section of SECTION_PLAN) {
    process.stdout.write(`  • ${section.heading} … `);
    const text = await callGemini({
      apiKey,
      model,
      system:
        'তুমি একজন মার্কসীয় রাজনৈতিক-অর্থনীতি বিশ্লেষক। বাংলায় স্পষ্ট, ঘন, তথ্যসচেতন ও অহংকারহীন গদ্য লেখো।',
      prompt: buildPrompt(topic, section, sections),
      maxTokens: Math.min(4096, Math.round(section.words * 2.6)),
    });
    const count = wordCount(text);
    sections.push({ heading: section.heading, paragraphs: splitParagraphs(text) });
    console.log(`${count} শব্দ`);
    await sleep(4500);
  }

  let total = sections.reduce(
    (sum, section) =>
      sum +
      section.heading.split(/\s+/).filter(Boolean).length +
      section.paragraphs.reduce((s, p) => s + wordCount(p), 0),
    0
  );

  // Top up with one more analytical section if the draft is short.
  let extra = 0;
  while (total < 5100 && extra < 2) {
    extra += 1;
    const heading = `পরিশিষ্ট ${extra}: আরও কিছু দ্বন্দ্ব ও প্রশ্ন`;
    process.stdout.write(`  • ${heading} … `);
    const text = await callGemini({
      apiKey,
      model,
      system:
        'তুমি একজন মার্কসীয় রাজনৈতিক-অর্থনীতি বিশ্লেষক। বাংলায় স্পষ্ট, ঘন, তথ্যসচেতন গদ্য লেখো।',
      prompt: `${buildPrompt(topic, { heading, words: 900 }, sections)}\n\nআগের অংশগুলোর সঙ্গে পুনরাবৃত্তি না করে নতুন কোণ (শ্রম, নারী, জাতি, পরিবেশ, সাংস্কৃতিক hegemony, সংগঠনের কৌশল) থেকে লেখো।`,
      maxTokens: 3000,
    });
    sections.push({ heading, paragraphs: splitParagraphs(text) });
    total = sections.reduce(
      (sum, section) =>
        sum +
        section.heading.split(/\s+/).filter(Boolean).length +
        section.paragraphs.reduce((s, p) => s + wordCount(p), 0),
      0
    );
    console.log(`${wordCount(text)} শব্দ (মোট ${total})`);
    await sleep(4500);
  }

  const readingTime = Math.max(1, Math.ceil(total / 180));
  const article = {
    slug: topic.slug,
    title: topic.title,
    dek: topic.dek,
    date: topic.date,
    region: topic.region,
    topics: topic.topics,
    sources: topic.sources,
    sections,
    wordCount: total,
    readingTime,
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const outPath = path.join(OUT_DIR, `${topic.slug}.json`);
  fs.writeFileSync(outPath, `${JSON.stringify(article, null, 2)}\n`, 'utf8');
  console.log(`  ✅ ${path.relative(ROOT, outPath)} — ${total} শব্দ, ${readingTime} মিনিট`);
  return article;
}

function splitParagraphs(text) {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean);
}

async function main() {
  loadEnv();
  const args = parseArgs(process.argv.slice(2));
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) {
    console.error('GEMINI_API_KEY missing (set it in .env or the environment)');
    process.exit(1);
  }
  if (!fs.existsSync(TOPICS_PATH)) {
    console.error(`Missing ${TOPICS_PATH}`);
    process.exit(1);
  }

  const model = args.model || process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const topics = JSON.parse(fs.readFileSync(TOPICS_PATH, 'utf8'));
  const selected = topics.filter((topic) => (args.slug ? topic.slug === args.slug : true));
  if (args.slug && selected.length === 0) {
    console.error(`No topic with slug ${args.slug}`);
    process.exit(1);
  }

  let generated = 0;
  for (const topic of selected) {
    if (generated >= args.limit) break;
    const outPath = path.join(OUT_DIR, `${topic.slug}.json`);
    if (fs.existsSync(outPath) && !args.force) {
      console.log(`↷ skip ${topic.slug} (already exists)`);
      continue;
    }
    await generateArticle(topic, { apiKey, model });
    generated += 1;
  }
  console.log(`\nDone. Generated ${generated} article(s) with ${model}.`);
}

main().catch((error) => {
  console.error(`\n❌ ${error.message}`);
  process.exit(1);
});
