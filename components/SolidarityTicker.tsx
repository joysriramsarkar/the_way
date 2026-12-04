'use client';

import React, { useState } from 'react';
import { useI18n, SUPPORTED_LANGUAGES } from './I18nProvider';
import { useTheme } from './ThemeProvider';

const TICKER_DATA: Record<string, Array<{ cat: string; text: string }>> = {
  bn: [
    { cat: 'শ্রমিক সংগ্রাম', text: 'লন্ডন ও প্যারিসে রেল শ্রমিকদের ঐতিহাসিক সমন্বিত ধর্মঘট সফল' },
    { cat: 'প্যালেস্টাইন', text: 'গাজায় সামরিক আগ্রাসনের বিরুদ্ধে জেনেভায় লক্ষ জনতার বৈশ্বিক সমাবেশ' },
    { cat: 'গ্লোবাল সাউথ', text: 'ডলারের একচেটিয়া আধিপত্য ভেঙে বহুমেরুকেন্দ্রিক বিকল্পের ডাক' },
    { cat: 'ভারত', text: 'শ্রমিক ও কৃষক আন্দোলনের সংযুক্ত দেশব্যাপী বিক্ষোভ' },
    { cat: 'জলবায়ু ন্যায়বিচার', text: 'জীবাশ্ম জ্বালানি কর্পোরেশনের ওপর বিশেষ বৈশ্বিক কর আরোপের দাবি' }
  ],
  en: [
    { cat: 'Labor Struggle', text: 'Historic coordinated rail strike succeeds across London and Paris' },
    { cat: 'Palestine', text: 'Global mass rally of 100,000 in Geneva demands immediate end to aggression in Gaza' },
    { cat: 'Global South', text: 'Call for multipolar economic alternatives challenging US dollar monopoly' },
    { cat: 'India', text: 'Nationwide joint protest by worker and peasant organizations gains massive momentum' },
    { cat: 'Climate Justice', text: 'Global coalition demands windfall climate tax on fossil fuel monopolies' }
  ],
  hi: [
    { cat: 'मजदूर संघर्ष', text: 'लंदन और पेरिस में रेलकर्मियों की ऐतिहासिक संयुक्त हड़ताल सफल' },
    { cat: 'फिलिस्तीन', text: 'गाजा में हमले के खिलाफ जेनेवा में लाखों लोगों का विशाल प्रदर्शन' },
    { cat: 'ग्लोबल साउथ', text: 'डॉलर के एकाधिकार को चुनौती देते हुए बहुध्रुवीय विकल्प की मांग' },
    { cat: 'भारत', text: 'मजदूर और किसान संगठनों का देशव्यापी संयुक्त विरोध प्रदर्शन' },
    { cat: 'जलवायु न्याय', text: 'जीवाश्म ईंधन बहुराष्ट्रीय निगमों पर वैश्विक जलवायु कर लगाने की मांग' }
  ],
  es: [
    { cat: 'Lucha Obrera', text: 'Histórica huelga ferroviaria coordinada triunfa en Londres y París' },
    { cat: 'Palestina', text: 'Gran concentración de 100,000 personas en Ginebra exige cese de agresión en Gaza' },
    { cat: 'Sur Global', text: 'Llamamiento a alternativas multipolares frente a la hegemonía del dólar' },
    { cat: 'América Latina', text: 'Movimientos campesinos fortalecen la soberanía alimentaria y comunitaria' },
    { cat: 'Justicia Climática', text: 'Exigen impuesto extraordinario a corporaciones transnacionales fósiles' }
  ]
};

export default function SolidarityTicker() {
  const { lang, setLang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const activeItems = TICKER_DATA[lang] || TICKER_DATA['en'] || TICKER_DATA['bn'];

  return (
    <div className="theway-ticker-bar w-full">
      <div className="container mx-auto">
        <div className="ticker-inner">
          <div className="ticker-badge">
            <span className="ticker-badge-pulse" />
            <span>{t('ticker.live', 'লাইভ সংহতি বার্তা')}</span>
          </div>

          <div className="ticker-marquee">
            <div className="ticker-track">
              {activeItems.concat(activeItems).map((item, idx) => (
                <span key={idx} className="ticker-item">
                  <strong>[{item.cat}]</strong> {item.text}
                  <span className="sep">★</span>
                </span>
              ))}
            </div>
          </div>

          <div className="ticker-actions">
            <div className="relative">
              <button
                type="button"
                className="lang-selector-btn cursor-pointer inline-flex items-center gap-1"
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                title="ভাষা নির্বাচন"
              >
                🌐 <span>{SUPPORTED_LANGUAGES[lang] || 'বাংলা'}</span> ▾
              </button>
              {langMenuOpen && (
                <div className="absolute top-full right-0 mt-1.5 bg-bg-card border border-border rounded-lg py-1.5 z-50 shadow-xl min-w-[130px] flex flex-col animate-fade-in">
                  {Object.entries(SUPPORTED_LANGUAGES).map(([code, name]) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setLang(code as any);
                        setLangMenuOpen(false);
                      }}
                      className={`px-3.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                        lang === code
                          ? 'bg-crimson-primary/10 text-crimson-primary font-bold'
                          : 'text-text-primary hover:bg-black/5 dark:hover:bg-white/5 font-medium'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className="theme-toggle-btn bg-white/10 hover:bg-white/15 border border-white/20 text-[#f3f4f6] rounded px-2 py-1 cursor-pointer text-xs transition-colors"
              onClick={toggleTheme}
              title="Light/Dark Mode Toggle"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
