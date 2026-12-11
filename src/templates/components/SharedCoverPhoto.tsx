import React from 'react';
import { Heart } from 'lucide-react';

/** Template preview cards live under /templates/ — they are not the couple's own photo. */
export const isTemplatePreviewImage = (src?: string) => !src || /(^|\/)templates\//.test(src);

interface SharedCoverPhotoProps {
  src?: string;
  alt?: string;
  /** Classes of the template's own photo frame (size, radius, border, shadow). */
  className: string;
  partner1Name?: string;
  partner2Name?: string;
  hostNames?: string;
  primaryColor?: string;
  isDarkTheme?: boolean;
}

const initialOf = (name?: string) => (name || '').trim().charAt(0).toUpperCase();

const ORBIT_DOTS = [0, 60, 120, 180, 240, 300];
const PETALS = [
  { left: '10%', delay: '0s', dur: '7s', size: 10 },
  { left: '27%', delay: '2.6s', dur: '8.4s', size: 8 },
  { left: '70%', delay: '1.3s', dur: '7.6s', size: 11 },
  { left: '88%', delay: '4.1s', dur: '8.8s', size: 9 },
];

/**
 * Cover photo of an invitation. With a real uploaded photo it renders the image as before;
 * without one it shows an animated monogram medallion built from the couple's initials.
 */
export const SharedCoverPhoto: React.FC<SharedCoverPhotoProps> = ({
  src,
  alt,
  className,
  partner1Name,
  partner2Name,
  hostNames,
  primaryColor = '#B48B47',
  isDarkTheme = false,
}) => {
  if (src && !isTemplatePreviewImage(src)) {
    return (
      <div className={className}>
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      </div>
    );
  }

  const parts = (hostNames || '').split(/\s*(?:&|\+| va | и | and )\s*/i).filter(Boolean);
  const a = initialOf(partner1Name) || initialOf(parts[0]);
  const b = initialOf(partner2Name) || initialOf(parts[1]);
  const tint = (pct: number) => `color-mix(in srgb, ${primaryColor} ${pct}%, transparent)`;
  const ink = isDarkTheme ? '#FFFFFF' : '#231E1B';

  return (
    <div
      className={`${className} gcv-root`}
      style={{
        background: isDarkTheme
          ? `radial-gradient(90% 80% at 50% 45%, ${tint(30)} 0%, rgba(10,8,14,0.9) 75%)`
          : `radial-gradient(90% 80% at 50% 45%, ${tint(20)} 0%, #FFFDFB 78%)`,
      }}
      role="img"
      aria-label={alt}
    >
      {/* soft light rays */}
      <div
        className="gcv-rays absolute -inset-1/2"
        style={{
          background: `repeating-conic-gradient(from 0deg, ${tint(isDarkTheme ? 16 : 11)} 0deg 6deg, transparent 6deg 24deg)`,
          maskImage: 'radial-gradient(circle, black 0%, transparent 60%)',
          WebkitMaskImage: 'radial-gradient(circle, black 0%, transparent 60%)',
        }}
        aria-hidden="true"
      />

      {/* drifting petals */}
      {PETALS.map((p, i) => (
        <span
          key={i}
          className="gph-petal absolute bottom-[-20px]"
          style={{ left: p.left, animationDelay: p.delay, animationDuration: p.dur, color: tint(i % 2 ? 60 : 40) }}
          aria-hidden="true"
        >
          <Heart style={{ width: p.size, height: p.size }} fill="currentColor" strokeWidth={0} />
        </span>
      ))}

      {/* medallion */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="gcv-medallion relative h-[78%] aspect-square">
          {/* outer dashed ring, slowly turning */}
          <svg viewBox="0 0 200 200" className="gcv-spin absolute inset-0 w-full h-full" fill="none" aria-hidden="true">
            <circle cx="100" cy="100" r="94" stroke={primaryColor} strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="2 7" strokeLinecap="round" />
          </svg>
          {/* inner ring drawn in */}
          <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full" fill="none" aria-hidden="true">
            <circle className="gcv-draw" cx="100" cy="100" r="80" stroke={primaryColor} strokeWidth="1.6" />
            <path
              className="gcv-draw gcv-draw-2"
              d="M56 150 C 76 166, 124 166, 144 150 M64 50 C 82 36, 118 36, 136 50"
              stroke={primaryColor}
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
          {/* orbiting dots */}
          <div className="gcv-orbit absolute inset-0" aria-hidden="true">
            {ORBIT_DOTS.map((deg, i) => (
              <span key={deg} className="absolute inset-0" style={{ transform: `rotate(${deg}deg)` }}>
                <span
                  className="absolute left-1/2 top-[9%] -translate-x-1/2 rounded-full"
                  style={{
                    width: i % 2 ? 4 : 6,
                    height: i % 2 ? 4 : 6,
                    background: primaryColor,
                    boxShadow: `0 0 10px ${tint(80)}`,
                  }}
                />
              </span>
            ))}
          </div>
          {/* monogram */}
          <div className="absolute inset-[22%] rounded-full flex items-center justify-center gcv-core"
            style={{
              background: isDarkTheme ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.75)',
              boxShadow: `0 10px 30px ${tint(25)}, inset 0 0 0 1px ${tint(35)}`,
            }}
          >
            <span className="gcv-shine absolute inset-0 rounded-full overflow-hidden" aria-hidden="true" />
            <div className="relative flex items-center gap-1 leading-none" style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", serif', color: ink }}>
              <span className="gcv-letter text-[clamp(26px,9vw,44px)] font-semibold">{a || '♥'}</span>
              <Heart className="gcv-beat w-4 h-4 mx-0.5" style={{ color: primaryColor }} fill="currentColor" strokeWidth={0} />
              <span className="gcv-letter gcv-letter-2 text-[clamp(26px,9vw,44px)] font-semibold">{b || '♥'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SharedCoverPhoto;
