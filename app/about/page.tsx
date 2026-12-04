import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'আমাদের সম্পর্কে | দ্য ওয়ে',
  description:
    'দ্য ওয়ে — আন্তর্জাতিক সমাজতান্ত্রিক চিন্তন, রাজনৈতিক অর্থনীতি ও শ্রমিক শ্রেণির সংগ্রামের একটি উন্মুক্ত বাংলা পোর্টাল।',
};

export default function AboutPage() {
  return (
    <div className="container about-page" style={{ maxWidth: '920px', margin: '0 auto', padding: '28px 20px 70px' }}>
      <header
        style={{
          background: 'linear-gradient(135deg, rgba(20,5,8,0.97) 0%, rgba(10,3,5,0.99) 100%)',
          border: '1px solid rgba(196,18,48,0.28)',
          borderRadius: '18px',
          padding: '2.2rem',
          marginBottom: '1.8rem',
        }}
      >
        <p style={{ margin: '0 0 6px', color: '#f87171', fontWeight: 700, fontSize: '0.78rem', letterSpacing: '0.08em' }}>
          পরিচিতি ও সম্পাদকীয় নীতি
        </p>
        <h1 style={{ fontFamily: "'Noto Serif Bengali', serif", fontSize: '2.1rem', fontWeight: 800, margin: '0 0 10px', color: '#fff' }}>
          দ্য ওয়ে (The Way)
        </h1>
        <p style={{ color: '#d1d5db', fontSize: '1rem', lineHeight: 1.8, margin: 0 }}>
          আন্তর্জাতিক সমাজতান্ত্রিক চিন্তন, রাজনৈতিক অর্থনীতি, সাম্রাজ্যবাদ-বিরোধী
          গণসংগ্রাম ও শ্রমিক শ্রেণির মুক্তির জন্য একটি উন্মুক্ত বাংলা জ্ঞান-পোর্টাল।
        </p>
      </header>

      <section style={{ marginBottom: '28px' }}>
        <h2 style={{ fontFamily: "'Noto Serif Bengali', serif", fontSize: '1.45rem', fontWeight: 800, margin: '0 0 10px' }}>
          আমরা কী করি
        </h2>
        <p style={{ fontSize: '1rem', lineHeight: 1.95, color: 'var(--text-primary)', margin: '0 0 12px' }}>
          দ্য ওয়ে মার্কসীয়-লেনিনীয় তত্ত্ব, রাজনৈতিক অর্থনীতি, ইতিহাস, শ্রমিক-কৃষক
          সংগ্রাম ও আন্তর্জাতিক সংহতির ওপর বাংলায় দীর্ঘমেয়াদি লেখা প্রকাশ করে।
          পাঠাগারে ধ্রুপদী গ্রন্থ, প্রবন্ধ, অনুবাদ, খবর-বিশ্লেষণ ও সংগঠন-নেটওয়ার্কের
          তথ্য এক জায়গায় রাখা হয়।
        </p>
        <p style={{ fontSize: '1rem', lineHeight: 1.95, color: 'var(--text-primary)', margin: 0 }}>
          আমরা কোনো ব্যক্তি বা সংগঠনের মুখপাত্র নই। প্রকাশিত লেখা লেখকের রাজনৈতিক
          বিশ্লেষণ; সম্পাদকীয় সিদ্ধান্ত, তথ্যসূত্র ও সংশোধনী নীতির অধীন।
        </p>
      </section>

      <section style={{ marginBottom: '28px' }}>
        <h2 style={{ fontFamily: "'Noto Serif Bengali', serif", fontSize: '1.45rem', fontWeight: 800, margin: '0 0 10px' }}>
          সম্পাদকীয় নীতি
        </h2>
        <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.98rem', lineHeight: 1.9 }}>
          <li>শ্রমিক শ্রেণি ও শোষিত মানুষের দৃষ্টিকোণকে অগ্রাধিকার; কোনো রাষ্ট্র-প্রচার নয়।</li>
          <li>তথ্য ও পরিসংখ্যানে সূত্র; অনিশ্চিত দাবি স্পষ্টভাবে “যাচাই প্রয়োজন” চিহ্নিত।</li>
          <li>বর্ণবাদ, জাতপাত, লিঙ্গবৈষম্য, সাম্প্রদায়িকতা ও সাম্রাজ্যবাদী হস্তক্ষেপের বিরুদ্ধে অবস্থান।</li>
          <li>ভিন্ন মতের সঙ্গে বিতর্কে যুক্তি, ব্যক্তিগত আক্রমণ নয়।</li>
          <li>ভুল ধরা পড়লে সংশোধনী স্বচ্ছভাবে প্রকাশ; লেখা গোপনে বদলানো হয় না।</li>
        </ul>
      </section>

      <section style={{ marginBottom: '28px' }}>
        <h2 style={{ fontFamily: "'Noto Serif Bengali', serif", fontSize: '1.45rem', fontWeight: 800, margin: '0 0 10px' }}>
          AI ও স্বচ্ছতা
        </h2>
        <p style={{ fontSize: '1rem', lineHeight: 1.95, color: 'var(--text-primary)', margin: '0 0 12px' }}>
          <strong>/assistant</strong>-এ ব্যবহৃত AI চ্যাট একটি সাধারণ সহায়ক; এটি কোনো
          সম্পাদকীয় লেখা নয় এবং এর উত্তর যাচাইয়ের দাবি রাখে। খবর-বিশ্লেষণগুলো
          সম্পাদকীয়ভাবে লেখা; কোনো স্বয়ংক্রিয় জেনারেটর দিয়ে প্রকাশ করা হয় না।
        </p>
        <p style={{ fontSize: '1rem', lineHeight: 1.95, color: 'var(--text-primary)', margin: 0 }}>
          AI-উত্তর কোথাও মূল সূত্র হিসেবে গণ্য হবে না। গুরুত্বপূর্ণ রাজনৈতিক, অর্থনৈতিক
          বা ঐতিহাসিক দাবির জন্য পাঠাগারের মূল গ্রন্থ ও প্রদত্ত সূত্র দেখুন।
        </p>
      </section>

      <section style={{ marginBottom: '28px' }}>
        <h2 style={{ fontFamily: "'Noto Serif Bengali', serif", fontSize: '1.45rem', fontWeight: 800, margin: '0 0 10px' }}>
          যোগাযোগ ও অবদান
        </h2>
        <p style={{ fontSize: '1rem', lineHeight: 1.95, color: 'var(--text-primary)', margin: '0 0 12px' }}>
          লেখা, সংশোধনী, অনুবাদ বা সূত্র পাঠাতে <Link href="/submit" style={{ color: 'var(--crimson-primary)', fontWeight: 700 }}>লেখা পাঠান</Link>{' '}
          ফর্ম ব্যবহার করুন। সংগঠন ও পাঠচক্রের তথ্যের জন্য <Link href="/directory" style={{ color: 'var(--crimson-primary)', fontWeight: 700 }}>ডিরেক্টরি</Link> দেখুন।
        </p>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0 }}>
          সাইটের মূল সূত্র: Britannica “Major Events of 2026”, AFP/TOB News, Wikipedia
          Current Events (2026), এবং প্রতিটি লেখার শেষে দেওয়া নির্দিষ্ট সূত্র।
        </p>
      </section>
    </div>
  );
}
