import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getNewsArticle, getNewsSlugs, getRelatedNews } from '@/lib/news';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getNewsSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getNewsArticle(slug);
  if (!article) return { title: 'খবর পাওয়া যায়নি' };

  return {
    title: `${article.title} | দ্য ওয়ে`,
    description: article.dek,
    openGraph: {
      title: article.title,
      description: article.dek,
      type: 'article',
      publishedTime: article.date,
    },
  };
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('bn-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export default async function NewsArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getNewsArticle(slug);
  if (!article) notFound();

  const related = getRelatedNews(article);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    description: article.dek,
    datePublished: article.date,
    inLanguage: 'bn',
    author: { '@type': 'Organization', name: 'দ্য ওয়ে' },
    publisher: { '@type': 'Organization', name: 'দ্য ওয়ে' },
  };

  return (
    <div className="container news-article" style={{ maxWidth: '1080px', margin: '0 auto', padding: '24px 20px 70px' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav aria-label="ব্রেডক্রাম্ব" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
        <Link href="/" style={{ color: 'inherit' }}>মূলপাতা</Link>
        <span> / </span>
        <Link href="/news" style={{ color: 'inherit' }}>খবর</Link>
        <span> / </span>
        <span>{article.region}</span>
      </nav>

      <article>
        <header style={{ marginBottom: '26px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, padding: '3px 9px', borderRadius: '4px', background: 'rgba(196,18,48,0.14)', color: '#f87171' }}>
              {article.region}
            </span>
            <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>{formatDate(article.date)}</span>
            <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>· {article.readingTime} মিনিট পাঠ</span>
            <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>· {article.wordCount.toLocaleString('bn-BD')} শব্দ</span>
          </div>

          <h1 style={{ fontFamily: "'Noto Serif Bengali', serif", fontSize: '2.35rem', fontWeight: 800, lineHeight: 1.4, margin: '6px 0 12px' }}>
            {article.title}
          </h1>
          <p style={{ fontSize: '1.08rem', color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
            {article.dek}
          </p>
        </header>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px', marginBottom: '26px' }}>
          {article.topics.map((topic) => (
            <span key={topic} style={{ fontSize: '11px', padding: '3px 9px', borderRadius: '12px', background: 'rgba(127,127,127,0.12)', color: 'var(--text-muted)' }}>
              #{topic}
            </span>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '28px' }}>
          <div>
            {article.sections.map((section, index) => (
              <section key={`${section.heading}-${index}`} style={{ marginBottom: '30px' }}>
                <h2 style={{ fontFamily: "'Noto Serif Bengali', serif", fontSize: '1.5rem', fontWeight: 800, margin: '0 0 12px', lineHeight: 1.5 }}>
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph, paragraphIndex) => (
                  <p
                    key={`${index}-${paragraphIndex}`}
                    style={{ fontSize: '1.02rem', lineHeight: 1.95, color: 'var(--text-primary)', margin: '0 0 14px' }}
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="card" style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px' }}>
              <h2 style={{ fontSize: '0.95rem', fontWeight: 800, margin: '0 0 10px' }}>সূত্র ও তথ্যসূত্র</h2>
              {article.sources.length === 0 ? (
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>এই লেখায় আলাদা সূত্র যুক্ত হয়নি।</p>
              ) : (
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.85rem', lineHeight: 1.7 }}>
                  {article.sources.map((source) => (
                    <li key={source.url}>
                      <a href={source.url} target="_blank" rel="noopener noreferrer" style={{ color: '#c41230' }}>
                        {source.title}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card" style={{ border: '1px solid rgba(196,18,48,0.25)', borderRadius: '12px', padding: '16px', background: 'rgba(196,18,48,0.06)' }}>
              <h2 style={{ fontSize: '0.9rem', fontWeight: 800, margin: '0 0 8px' }}>সম্পাদকীয় নোট</h2>
              <p style={{ margin: 0, fontSize: '0.82rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                এটি একটি মার্কসীয় বিশ্লেষণ, মূল সংবাদ প্রতিবেদন নয়। ঘটনার তারিখ, সংখ্যা ও দাবি
                মূল সূত্র থেকে যাচাই করে নিন। ভুল ধরতে <Link href="/submit" style={{ color: '#c41230' }}>লিখুন</Link>।
              </p>
            </div>
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section style={{ marginTop: '40px', borderTop: '1px solid var(--border-color)', paddingTop: '22px' }}>
          <h2 style={{ fontFamily: "'Noto Serif Bengali', serif", fontSize: '1.3rem', fontWeight: 800, margin: '0 0 14px' }}>
            সম্পর্কিত বিশ্লেষণ
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/news/${item.slug}`}
                className="card"
                style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '14px', textDecoration: 'none', color: 'inherit' }}
              >
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{formatDate(item.date)}</span>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '4px 0 6px', lineHeight: 1.5 }}>{item.title}</h3>
                <span style={{ fontSize: '0.82rem', color: '#c41230', fontWeight: 700 }}>পড়ুন ➔</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
