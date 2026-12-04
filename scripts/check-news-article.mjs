#!/usr/bin/env node
import fs from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('usage: node scripts/check-news-article.mjs <article.json>');
  process.exit(2);
}

let article;
try {
  article = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch (error) {
  console.error(`invalid JSON: ${error.message}`);
  process.exit(1);
}

const required = ['slug', 'title', 'dek', 'date', 'region', 'topics', 'sources', 'sections'];
const missing = required.filter((key) => article[key] === undefined);
if (missing.length) {
  console.error(`missing fields: ${missing.join(', ')}`);
  process.exit(1);
}

if (!Array.isArray(article.sections) || article.sections.length < 4) {
  console.error('sections must be an array with at least 4 entries');
  process.exit(1);
}

let words = 0;
for (const section of article.sections) {
  if (!section.heading || !Array.isArray(section.paragraphs)) {
    console.error('each section needs heading and paragraphs[]');
    process.exit(1);
  }
  words += section.heading.split(/\s+/).filter(Boolean).length;
  for (const paragraph of section.paragraphs) {
    if (typeof paragraph !== 'string' || !paragraph.trim()) {
      console.error('empty paragraph');
      process.exit(1);
    }
    words += paragraph.split(/\s+/).filter(Boolean).length;
  }
}

if (words < 5000) {
  console.error(`too short: ${words} words (need >= 5000)`);
  process.exit(1);
}

console.log(`OK ${article.slug}: ${words} words, ${article.sections.length} sections`);
