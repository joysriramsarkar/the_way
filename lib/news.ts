import fs from 'node:fs';
import path from 'node:path';

export interface NewsSource {
  title: string;
  url: string;
}

export interface NewsSection {
  heading: string;
  paragraphs: string[];
}

export interface NewsArticle {
  slug: string;
  title: string;
  dek: string;
  date: string;
  region: string;
  topics: string[];
  sources: NewsSource[];
  sections: NewsSection[];
  wordCount: number;
  readingTime: number;
}

export type NewsSummary = Omit<NewsArticle, 'sections'>;

const NEWS_DIR = path.join(process.cwd(), 'data', 'news', '2026');

function countWords(article: NewsArticle): number {
  return article.sections.reduce(
    (total, section) =>
      total +
      section.heading.split(/\s+/).filter(Boolean).length +
      section.paragraphs.reduce(
        (sum, paragraph) => sum + paragraph.split(/\s+/).filter(Boolean).length,
        0
      ),
    0
  );
}

function loadAll(): NewsArticle[] {
  if (!fs.existsSync(NEWS_DIR)) return [];

  return fs
    .readdirSync(NEWS_DIR)
    .filter((file) => file.endsWith('.json'))
    .map((file) => {
      const raw = fs.readFileSync(path.join(NEWS_DIR, file), 'utf8');
      const parsed = JSON.parse(raw) as NewsArticle;
      const wordCount = parsed.wordCount || countWords(parsed);
      return {
        ...parsed,
        wordCount,
        readingTime: parsed.readingTime || Math.max(1, Math.ceil(wordCount / 180)),
      };
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function getAllNews(): NewsSummary[] {
  return loadAll().map(({ sections: _sections, ...summary }) => summary);
}

export function getNewsArticle(slug: string): NewsArticle | null {
  return loadAll().find((article) => article.slug === slug) || null;
}

export function getNewsSlugs(): string[] {
  return loadAll().map((article) => article.slug);
}

export function getRelatedNews(article: NewsArticle, limit = 3): NewsSummary[] {
  return getAllNews()
    .filter((candidate) => candidate.slug !== article.slug)
    .map((candidate) => ({
      candidate,
      score: candidate.topics.filter((topic) => article.topics.includes(topic)).length,
    }))
    .sort((a, b) => b.score - a.score || (a.candidate.date < b.candidate.date ? 1 : -1))
    .slice(0, limit)
    .map((entry) => entry.candidate);
}
