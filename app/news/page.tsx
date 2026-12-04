import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllNews } from '@/lib/news';

export const metadata: Metadata = {
  title: 'খবর ও মার্কসীয় বিশ্লেষণ — ২০২৬ | দ্য ওয়ে',
  description:
    '২০২৬ সালের গুরুত্বপূর্ণ ঘটনা, রাজনৈতিক অর্থনীতি, সাম্রাজ্যবাদ ও শ্রেণিসংগ্রামের মার্কসীয় বিশ্লেষণ।',
};

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('bn-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export default function NewsIndexPage() {
  const articles = getAllNews();
  const totalWords = articles.reduce((sum, article) => sum + article.wordCount, 0);

  return (
    <div className="container news-index" style={{ maxWidth: '1100px', margin: '0 auto', padding: '28px 20px 70px' }}>
      <header
        style={{
          background: 'linear-gradient(135deg, rgba(20,5,8,0.97) 0%, rgba(10,3,5,0.99) 100%)',
          border: '1px solid rgba(196,18,48,0.28)',
          borderRadius: '18px',
          padding: '2.2rem',
          marginBottom: '1.6rem',
        }}
      >
        <p style={{ margin: '0 0 6px', color: '#f87171', fontWeight: 700, fontSize: '0.78rem', letterSpacing: '0.08em' }}>
          ২০২৬ · ঘটনা ও বিশ্লেষণ
        </p>
        <h1 style={{ fontFamily: "'Noto Serif Bengali', serif", fontSize: '2.15rem', fontWeight: 800, margin: '0 0 10px', color: '#fff' }}>
          📰 খবর ও মার্কসীয় বিশ্লেষণ
        </h1>
        <p style={{ color: '#d1d5db', fontSize: '0.98rem', lineHeight: 1.7, margin: 0, maxWidth: '720px' }}>
          ২০২৬ সালের রাজনৈতিক, অর্থনৈতিক, সামাজিক ও পরিবেশগত ঘটনাকে শ্রেণি, পুঁজি,
          সাম্রাজ্যবাদ ও রাষ্ট্রক্ষমতার দৃষ্টিকোণ থেকে বিশ্লেষণ। প্রতিটি লেখার শেষে মূল সূত্র দেওয়া আছে।
        </p>
        <p style={{ color: '#9ca3af', fontSize: '0.82rem', margin: '14px 0 0' }}>
          {articles.length}টি লেখা · মোট {totalWords.toLocaleString('bn-BD')} শব্দ · প্রতিটি লেখা
          স্বাধীন বিশ্লেষণ, মূল খবর নয়
        </p>
      </header>

      {articles.length === 0 ? (
        <div
          className="card"
          style={{
            padding: '48px 24px',
            textAlign: 'center',
            color: 'var(--text-muted)',
            border: '1px solid var(--border-color)',
            borderRadius: '14px',
          }}
        >
          খবর সেকশন প্রস্তুত হচ্ছে। খুব শিগগিরই ২০২৬ সালের ঘটনাভিত্তিক বিশ্লেষণ প্রকাশিত হবে।
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {articles.map((article) => (
            <article
              key={article.slug}
              className="card"
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: '14px',
                padding: '20px 22px',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: 'rgba(196,18,48,0.14)', color: '#f87171' }}>
                  {article.region}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{formatDate(article.date)}</span>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>· {article.readingTime} মিনিট পাঠ</span>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>· {article.wordCount.toLocaleString('bn-BD')} শব্দ</span>
              </div>

              <h2 style={{ fontFamily: "'Noto Serif Bengali', serif", fontSize: '1.45rem', fontWeight: 800, margin: '4px 0 6px', lineHeight: 1.45 }}>
                <Link href={`/news/${article.slug}`} style={{ color: 'var(--text-primary)', textDecoration: 'none' }}>
                  {article.title}
                </Link>
              </h2>

              <p style={{ margin: '0 0 10px', color: 'var(--text-secondary)', fontSize: '0.94rem', lineHeight: 1.7 }}>
                {article.dek}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                {article.topics.slice(0, 5).map((topic) => (
                  <span key={topic} style={{ fontSize: '11px', padding: '2px 7px', borderRadius: '10px', background: 'rgba(127,127,127,0.12)', color: 'var(--text-muted)' }}>
                    #{topic}
                  </span>
                ))}
              </div>

              <Link href={`/news/${article.slug}`} style={{ color: '#c41230', fontWeight: 700, fontSize: '0.9rem', textDecoration: 'none' }}>
                সম্পূর্ণ বিশ্লেষণ পড়ুন ➔
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
