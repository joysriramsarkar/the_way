'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';
import { useI18n } from './I18nProvider';
import SolidarityTicker from './SolidarityTicker';
import Logo from './Logo';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '/', label: t('nav.home', 'মূলপাতা') },
    { href: '/sections/theory-philosophy', label: t('nav.theory', 'তত্ত্ব ও দর্শন') },
    { href: '/sections/imperialism-geopolitics', label: t('nav.imperialism', 'সাম্রাজ্যবাদ ও বিশ্ব-রাজনীতি') },
    { href: '/sections/labor-peasant', label: t('nav.labour', 'শ্রম ও গণসংগ্রাম') },
    { href: '/sections/political-economy', label: t('nav.economy', 'রাজনৈতিক অর্থনীতি') },
    { href: '/sections/culture-revolution', label: t('nav.culture', 'সংস্কৃতি ও বিপ্লব') },
    { href: '/sections/manifestos-archives', label: t('nav.manifestos', 'ইশতেহার ও দলিল') },
    { href: '/books', label: `📖 ${t('nav.library', 'লাইব্রেরি')}` },
    { href: '/events', label: `📅 ${t('nav.events', 'ইভেন্ট')}` },
    { href: '/organizations', label: `🏛️ ${t('nav.organizations', 'সংগঠন')}` },
    { href: '/feed', label: `🌐 ${t('nav.feed', 'ফিড')}` },
    { href: '/news', label: '📰 খবর' },
    { href: '/assistant', label: '🤖 AI সহায়ক' },
    { href: '/directory', label: `👥 ${t('nav.directory', 'ডিরেক্টরি')}` },
    { href: '/groups', label: `📚 ${t('nav.groups', 'পাঠচক্র')}` },
    { href: '/solidarity', label: `✊ ${t('nav.solidarity', 'সংহতি')}` },
    { href: '/translations', label: `🌐 ${t('nav.translations', 'অনুবাদ')}` },
    { href: '/languages', label: `🗣️ ${t('nav.languages', 'ভাষাসমূহ')}` }
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <>
      <SolidarityTicker />

      <header className="theway-header w-full" role="banner">
        <div className="container mx-auto">
          <div className="header-main-row">
            {/* Brand Logo */}
            <Link href="/" className="header-brand" title="The Way Home" aria-label="The Way Homepage">
              <Logo variant="auto" height={46} className="brand-logo-svg" />
            </Link>

            {/* Header Controls */}
            <div className="header-controls">
              {/* Quick Search */}
              <form onSubmit={handleSearch} className="flex items-center">
                <div className="flex items-center bg-bg-card border border-border rounded-full px-3 py-1 gap-1.5 focus-within:border-crimson-primary transition-colors">
                  <span className="text-xs text-text-muted">🔍</span>
                  <input
                    type="text"
                    placeholder={t('nav.search_placeholder', 'অনুসন্ধান...')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent border-none outline-none text-text-primary text-xs w-28 md:w-36 placeholder:text-text-muted"
                  />
                  <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-bg-body text-text-muted border border-border">
                    ↵
                  </kbd>
                </div>
              </form>

              {/* Join Solidarity */}
              <Link href="/solidarity" className="btn-solid-crimson header-solidarity-btn">
                ✊ <span>{t('nav.organize', 'সংগঠিত হোন')}</span>
              </Link>

              {/* Auth Controls */}
              <div className="header-auth-group">
                {user ? (
                  <div className="flex items-center gap-2">
                    <Link href="/profile?user=me" className="header-user-pill">
                      <span className="header-user-avatar-sm">
                        {(user.name || user.email || 'U').slice(0, 2).toUpperCase()}
                      </span>
                      <span>{(user.name || user.email.split('@')[0]).slice(0, 12)}</span>
                      <span className="header-user-role-tag">{user.role || 'Staff'}</span>
                    </Link>
                    {['Admin', 'Editor', 'Moderator'].includes(user.role) && (
                      <Link href="/admin" className="btn-auth-header btn-auth-login" title="Admin Control Room">
                        ⚙️ <span className="hide-mobile">{t('nav.admin', 'অ্যাডমিন')}</span>
                      </Link>
                    )}
                    <button
                      onClick={logout}
                      className="btn-auth-logout"
                      title={t('nav.logout', 'লগআউট')}
                      type="button"
                    >
                      🚪
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-1.5">
                    <Link href="/login" className="btn-auth-header btn-auth-login">
                      🔑 <span>{t('nav.login', 'লগইন')}</span>
                    </Link>
                    <Link href="/register" className="btn-auth-header btn-auth-signup">
                      ✍️ <span>{t('nav.register', 'নিবন্ধন')}</span>
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile Menu Button */}
              <button
                type="button"
                className="btn-menu-mobile"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle Navigation"
              >
                ☰
              </button>
            </div>
          </div>
        </div>

        {/* Section Navigation Strip */}
        <div className="header-nav-strip w-full">
          <div className="container mx-auto">
            <div className="nav-strip-inner">
              <nav className="nav-sections-scroll" aria-label="Main Navigation">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`nav-sec-link ${isActive ? 'active' : ''}`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-border bg-bg-card px-5 py-4 flex flex-col gap-2.5 md:hidden animate-fade-in">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`py-1.5 text-sm transition-colors ${
                  pathname === link.href
                    ? 'text-crimson-primary font-bold'
                    : 'text-text-primary hover:text-crimson-primary font-medium'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </header>
    </>
  );
}
