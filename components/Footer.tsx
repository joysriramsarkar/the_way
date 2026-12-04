'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Logo from './Logo';
import { useI18n } from './I18nProvider';

export default function Footer() {
  const { lang, t } = useI18n();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setTimeout(() => {
        setSubscribed(false);
        setEmail('');
      }, 3500);
    }
  };

  return (
    <footer className="theway-footer w-full" role="contentinfo">
      <div className="container mx-auto">
        <div className="footer-top-grid">
          {/* Brand Col */}
          <div className="footer-brand-col">
            <Link href="/" aria-label="The Way Home">
              <Logo variant="light" height={44} />
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mt-4 mb-6">
              {t('footer.desc', 'আন্তর্জাতিক সমাজতান্ত্রিক চিন্তন, রাজনৈতিক অর্থনীতি, সাম্রাজ্যবাদ-বিরোধী গণসংগ্রাম ও শ্রমিক শ্রেণির মুক্তির উন্মুক্ত বহুমাত্রিক জ্ঞান-পোর্টাল।')}
            </p>
            <div className="footer-motto-box">
              {t('footer.motto', '“জগতের সকল শোষিত মানুষ, এক হও!”')}
              <br />
              <span className="text-xs opacity-85 font-medium">
                {t('footer.motto_author', '— কার্ল মার্ক্স ও ফ্রেডরিখ এঙ্গেলস')}
              </span>
            </div>
          </div>

          {/* Core Focus Sections */}
          <div className="footer-links-col">
            <h4 className="footer-col-title">{t('footer.col_topics', 'প্রধান বিষয়সমূহ')}</h4>
            <ul className="footer-links-list">
              <li><Link href="/sections/theory-philosophy">{t('nav.theory', 'তত্ত্ব ও দর্শন')}</Link></li>
              <li><Link href="/sections/imperialism-geopolitics">{t('nav.imperialism', 'সাম্রাজ্যবাদ ও বিশ্ব-রাজনীতি')}</Link></li>
              <li><Link href="/sections/labor-peasant">{t('nav.labour', 'শ্রম ও গণসংগ্রাম')}</Link></li>
              <li><Link href="/sections/political-economy">{t('nav.economy', 'রাজনৈতিক অর্থনীতি')}</Link></li>
              <li><Link href="/sections/culture-revolution">{t('nav.culture', 'সংস্কৃতি ও বিপ্লব')}</Link></li>
              <li><Link href="/sections/manifestos-archives">{t('nav.manifestos', 'ইশতেহার ও ঐতিহাসিক দলিল')}</Link></li>
            </ul>
          </div>

          {/* Movement & Hub */}
          <div className="footer-links-col">
            <h4 className="footer-col-title">{t('footer.col_resources', 'আন্দোলন ও সম্পদ')}</h4>
            <ul className="footer-links-list">
              <li><Link href="/books">📖 {t('nav.library', 'লাল পাঠাগার')}</Link></li>
              <li><Link href="/feed">🌐 {t('nav.feed', 'সংহতি ফিড')}</Link></li>
              <li><Link href="/directory">👥 {t('nav.directory', 'ডিরেক্টরি')}</Link></li>
              <li><Link href="/events">📅 {t('nav.events', 'কর্মসূচি ও সম্মেলন')}</Link></li>
              <li><Link href="/groups">📚 {t('nav.groups', 'পাঠচক্র নেটওয়ার্ক')}</Link></li>
              <li><Link href="/solidarity">✊ {t('nav.solidarity', 'সংহতি হাব')}</Link></li>
              <li><Link href="/translations">🌐 {t('nav.translations', 'অনুবাদ কেন্দ্র')}</Link></li>
              <li><Link href="/languages">🗣️ {t('nav.languages', 'ভাষাসমূহ')}</Link></li>
            </ul>
          </div>

          {/* Connect & Admin */}
          <div className="footer-links-col">
            <h4 className="footer-col-title">{t('footer.col_connect', 'যোগাযোগ ও সম্পাদকীয়')}</h4>
            <ul className="footer-links-list">
              <li><Link href="/submit">✍️ {t('nav.submit', 'লেখা পাঠান')}</Link></li>
              <li><Link href="/about">ℹ️ {t('nav.about', 'আমাদের সম্পর্কে')}</Link></li>
              <li>
                <Link href="/sections/manifestos-archives" style={{ color: 'var(--crimson-light)' }}>
                  ★ {t('footer.charter', 'ঘোষণাপত্র ও চার্টার')}
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-gold-bright">
                  🔒 {t('nav.admin', 'অ্যাডমিন')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Box */}
          <div className="footer-newsletter-col">
            <h4 className="footer-col-title">{t('footer.bulletin_title', 'মেহনতি মানুষের সমাজতান্ত্রিক বুলেটিন')}</h4>
            <p className="text-xs text-gray-400 mb-4 leading-relaxed">
              {t('footer.bulletin_desc', 'বিশ্বজুড়ে শ্রমিক আন্দোলন, সাম্রাজ্যবাদবিরোধী রিপোর্ট ও তাত্ত্বিক বিশ্লেষণ প্রতি সপ্তাহে আপনার ইনবক্সে পেতে সাবস্ক্রাইব করুন।')}
            </p>
            {subscribed ? (
              <div className="p-2.5 bg-green-500/15 text-green-500 rounded-md text-xs">
                {t('footer.bulletin_success', '✓ সাবস্ক্রিপশন সফল হয়েছে! ধন্যবাদ।')}
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="subscribe-form-row">
                <input
                  type="email"
                  placeholder={t('footer.bulletin_placeholder', 'আপনার ইমেইল ঠিকানা...')}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="subscribe-input bg-[#161b22] text-white border-gray-700"
                />
                <button type="submit" className="btn-solid-crimson px-3.5 py-2 text-xs">
                  {t('footer.bulletin_btn', 'সাবস্ক্রাইব')}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom-bar">
          <div>
            {t('footer.copyleft', 'ↄ কপিলেফট ২০২৬ দ্য ওয়ে কালেক্টিভ — জ্ঞানের মুক্ত প্রসারে কোনো কপিরাইট নেই।')}
          </div>
          <div className="flex gap-5 items-center">
            <span>{t('footer.workers_unite', 'Workers of the world, unite!')}</span>
            <a href="#top" className="text-crimson-light no-underline font-semibold hover:underline">
              {t('footer.back_to_top', '↑ শীর্ষে যান')}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
