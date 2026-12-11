import React, { useState } from 'react';
import { Language } from '../../types';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { translations } from '../../locales';
import { isTemplatePreviewImage } from './SharedCoverPhoto';

// The builder seeds the gallery with the template's own preview card; it never counts as a photo.
const isTemplatePreview = isTemplatePreviewImage;

const PETALS = [
  { left: '8%', delay: '0s', dur: '7.5s', size: 12 },
  { left: '22%', delay: '2.2s', dur: '8.5s', size: 9 },
  { left: '38%', delay: '4.6s', dur: '7s', size: 11 },
  { left: '61%', delay: '1.1s', dur: '9s', size: 10 },
  { left: '76%', delay: '3.4s', dur: '7.8s', size: 13 },
  { left: '90%', delay: '5.6s', dur: '8.2s', size: 9 },
];
const SPARKLES = [
  { top: '14%', left: '14%', delay: '0s' },
  { top: '22%', left: '84%', delay: '0.9s' },
  { top: '68%', left: '9%', delay: '1.6s' },
  { top: '74%', left: '88%', delay: '0.4s' },
  { top: '10%', left: '56%', delay: '2.1s' },
];

/** Animated placeholder shown when the couple has not uploaded any photos yet. */
const GalleryPlaceholder: React.FC<{ primary: string; dark: boolean; line1: string; line2: string }> = ({
  primary,
  dark,
  line1,
  line2,
}) => {
  const tint = (pct: number) => `color-mix(in srgb, ${primary} ${pct}%, transparent)`;
  const card = dark ? 'rgba(255,255,255,0.08)' : '#FFFFFF';
  return (
    <div
      className="gph-root relative max-w-lg mx-auto rounded-3xl overflow-hidden shadow-xl aspect-[4/3] border"
      style={{
        borderColor: tint(28),
        background: dark
          ? `radial-gradient(120% 90% at 50% 0%, ${tint(26)} 0%, rgba(0,0,0,0.25) 70%)`
          : `radial-gradient(120% 90% at 50% 0%, ${tint(16)} 0%, #FFFDFB 72%)`,
      }}
      role="img"
      aria-label={`${line1}. ${line2}`}
    >
      {/* slow rotating glow */}
      <div
        className="gph-glow absolute -inset-1/2 opacity-70"
        style={{ background: `conic-gradient(from 0deg, transparent 0deg, ${tint(22)} 90deg, transparent 180deg, ${tint(14)} 270deg, transparent 360deg)` }}
        aria-hidden="true"
      />

      {/* rising petals / hearts */}
      {PETALS.map((pt, i) => (
        <span
          key={i}
          className="gph-petal absolute bottom-[-24px]"
          style={{ left: pt.left, animationDelay: pt.delay, animationDuration: pt.dur, color: tint(i % 2 ? 55 : 38) }}
          aria-hidden="true"
        >
          <Heart style={{ width: pt.size, height: pt.size }} fill="currentColor" strokeWidth={0} />
        </span>
      ))}

      {/* twinkling sparkles */}
      {SPARKLES.map((sp, i) => (
        <span
          key={i}
          className="gph-sparkle absolute w-3 h-3"
          style={{ top: sp.top, left: sp.left, animationDelay: sp.delay, color: primary }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-full h-full" fill="currentColor">
            <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
          </svg>
        </span>
      ))}

      {/* fanned polaroid frames */}
      <div className="absolute inset-0 flex items-center justify-center pb-16" aria-hidden="true">
        <div className="relative w-[34%] aspect-[4/5]">
          <div
            className="gph-card gph-card-l absolute inset-0 rounded-2xl shadow-lg p-2 pb-7"
            style={{ background: card, border: `1px solid ${tint(20)}` }}
          >
            <div className="w-full h-full rounded-xl" style={{ background: `linear-gradient(160deg, ${tint(18)}, ${tint(6)})` }} />
          </div>
          <div
            className="gph-card gph-card-r absolute inset-0 rounded-2xl shadow-lg p-2 pb-7"
            style={{ background: card, border: `1px solid ${tint(20)}` }}
          >
            <div className="w-full h-full rounded-xl" style={{ background: `linear-gradient(200deg, ${tint(18)}, ${tint(6)})` }} />
          </div>
          <div
            className="gph-card gph-card-c absolute inset-0 rounded-2xl shadow-xl p-2 pb-7"
            style={{ background: card, border: `1px solid ${tint(30)}` }}
          >
            <div
              className="relative w-full h-full rounded-xl overflow-hidden flex items-center justify-center"
              style={{ background: `linear-gradient(180deg, ${tint(14)}, ${tint(4)})` }}
            >
              <span className="gph-shine absolute inset-y-0 -left-1/2 w-1/2" />
              <svg viewBox="0 0 120 80" className="w-[78%] gph-rings" fill="none" stroke={primary} strokeWidth="3.2" strokeLinecap="round">
                <circle className="gph-ring" cx="46" cy="44" r="22" />
                <circle className="gph-ring gph-ring-2" cx="74" cy="44" r="22" />
                <path className="gph-gem" d="M40 18l6-7 6 7-6 6z" fill={primary} stroke="none" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* caption */}
      <div className="absolute inset-x-0 bottom-0 px-5 pb-4 pt-8 text-center gph-caption"
        style={{ background: dark ? 'linear-gradient(0deg, rgba(0,0,0,0.45), transparent)' : 'linear-gradient(0deg, rgba(255,253,251,0.95), transparent)' }}
      >
        <p className={`text-sm sm:text-[15px] font-semibold leading-snug ${dark ? 'text-white' : 'text-[#231E1B]'}`}>{line1}</p>
        <p className={`text-[11.5px] mt-0.5 ${dark ? 'text-white/70' : 'text-[#7A6A63]'}`}>{line2}</p>
      </div>
    </div>
  );
};

interface SharedGalleryProps {
  images: string[];
  title?: string;
  language?: Language;
  primaryColor?: string;
  isDarkTheme?: boolean;
  headingFont?: string;
}

export const SharedGallery: React.FC<SharedGalleryProps> = ({
  images,
  title,
  language = 'uz',
  primaryColor = '#B48B47',
  isDarkTheme = false,
  headingFont = 'Cormorant Garamond',
}) => {
  const [rawIdx, setActiveIdx] = useState(0);
  const photos = (images || []).filter((src) => !isTemplatePreview(src));
  const activeIdx = photos.length ? Math.min(rawIdx, photos.length - 1) : 0;

  const t = translations[language] || translations.uz;
  const uzLabels = {
    defaultTitle: 'Bizning baxtli lahzalarimiz',
    photos: 'Suratlar',
    emptyLine1: 'Eng go‘zal lahzalarimiz tez orada shu yerda',
    emptyLine2: 'Baxtli kunimizni birga muhrlaymiz',
  };
  const labels = {
    uz: uzLabels,
    ru: {
      defaultTitle: 'Наши счастливые моменты',
      photos: 'Фотографии',
      emptyLine1: 'Самые красивые моменты скоро появятся здесь',
      emptyLine2: 'Запечатлеем наш счастливый день вместе',
    },
    en: {
      defaultTitle: 'Moments of Love & Joy',
      photos: 'Gallery',
      emptyLine1: 'Our most beautiful moments are coming soon',
      emptyLine2: 'Let’s capture our happy day together',
    },
  }[language] || uzLabels;

  if (photos.length === 0) {
    return (
      <div className="space-y-4 text-center">
        <div>
          <span className="text-[11px] uppercase tracking-widest font-bold" style={{ color: primaryColor }}>
            {labels.photos}
          </span>
          <h3 className={`text-xl sm:text-2xl font-bold mt-1 ${isDarkTheme ? 'text-white' : 'text-[#231E1B]'}`} style={{ fontFamily: headingFont }}>
            {title || labels.defaultTitle}
          </h3>
        </div>
        <GalleryPlaceholder primary={primaryColor} dark={isDarkTheme} line1={labels.emptyLine1} line2={labels.emptyLine2} />
      </div>
    );
  }

  return (
    <div className="space-y-4 text-center">
      <div>
        <span className="text-[11px] uppercase tracking-widest font-bold" style={{ color: primaryColor }}>
          {labels.photos}
        </span>
        <h3 className={`text-xl sm:text-2xl font-bold mt-1 ${isDarkTheme ? 'text-white' : 'text-[#231E1B]'}`} style={{ fontFamily: headingFont }}>
          {title || labels.defaultTitle}
        </h3>
      </div>

      <div className="relative max-w-lg mx-auto rounded-3xl overflow-hidden shadow-xl aspect-4/3 border-2 border-white/40 group">
        <img
          src={photos[activeIdx]}
          alt="Gallery"
          className="w-full h-full object-cover transition-all duration-500"
        />

        {photos.length > 1 && (
          <>
            <button
              onClick={() => setActiveIdx((p) => (p > 0 ? p - 1 : photos.length - 1))}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center backdrop-blur-md opacity-80 hover:opacity-100 transition-opacity"
              aria-label={t.shared.prevPhotoAria}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveIdx((p) => (p < photos.length - 1 ? p + 1 : 0))}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center backdrop-blur-md opacity-80 hover:opacity-100 transition-opacity"
              aria-label={t.shared.nextPhotoAria}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md">
              {photos.map((img, i) => (
                <button
                  key={`dot-${img?.slice(-10) || 'img'}-${i}`}
                  onClick={() => setActiveIdx(i)}
                  className={`w-2 h-2 rounded-full transition-all ${activeIdx === i ? 'w-4 bg-white' : 'bg-white/50'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="flex items-center justify-center gap-2 overflow-x-auto py-2 no-scrollbar">
          {photos.map((img, i) => (
            <button
              key={`thumb-${img?.slice(-10) || 'img'}-${i}`}
              onClick={() => setActiveIdx(i)}
              className={`w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                activeIdx === i ? 'ring-2 ring-offset-2 scale-105' : 'opacity-60 hover:opacity-100'
              }`}
              style={{
                borderColor: activeIdx === i ? primaryColor : 'transparent',
              }}
            >
              <img src={img} alt={`Thumb ${i}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
