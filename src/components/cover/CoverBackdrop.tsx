import React from 'react';
import type { CoverTheme } from './coverThemes';

interface CoverBackdropProps {
  /** Envelope theme of the template; null for templates that open with the cover video. */
  theme: CoverTheme | null;
  /** Page colour used when the template has no envelope theme. */
  fallbackColor?: string;
}

type Kind = 'petal' | 'heart' | 'ring' | 'sparkle';

interface Flyer {
  kind: Kind;
  left: number; // %
  size: number; // px
  delay: number; // s
  dur: number; // s
  drift: number; // px, horizontal sway
  spin: number; // deg over the flight
  tone: 0 | 1 | 2;
}

/** Deterministic pseudo-random so every render (and SSR/hydration) lays items out identically. */
const rand = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

const build = (kind: Kind, count: number, seed: number, sizes: [number, number], durs: [number, number]): Flyer[] =>
  Array.from({ length: count }, (_, i) => {
    const r = (k: number) => rand(seed + i * 17 + k);
    return {
      kind,
      left: Math.round((i + r(1)) * (100 / count)),
      size: Math.round(sizes[0] + r(2) * (sizes[1] - sizes[0])),
      delay: -Math.round(r(3) * durs[1] * 10) / 10,
      dur: Math.round((durs[0] + r(4) * (durs[1] - durs[0])) * 10) / 10,
      drift: Math.round(30 + r(5) * 70) * (r(6) > 0.5 ? 1 : -1),
      spin: Math.round(120 + r(7) * 360) * (r(8) > 0.5 ? 1 : -1),
      tone: (Math.floor(r(9) * 3) % 3) as 0 | 1 | 2,
    };
  });

const PETALS = build('petal', 18, 3, [16, 30], [13, 22]);
const HEARTS = build('heart', 12, 41, [14, 26], [14, 24]);
const RINGS = build('ring', 6, 77, [30, 44], [20, 30]);
const SPARKLES = Array.from({ length: 22 }, (_, i) => ({
  top: Math.round(rand(i * 5 + 1) * 96),
  left: Math.round(rand(i * 5 + 2) * 98),
  size: Math.round(6 + rand(i * 5 + 3) * 10),
  delay: -Math.round(rand(i * 5 + 4) * 40) / 10,
  dur: Math.round((2.4 + rand(i * 5 + 5) * 2.6) * 10) / 10,
}));
const ORBS = [
  { top: '8%', left: '6%', size: 420, dur: 26, delay: 0 },
  { top: '55%', left: '72%', size: 480, dur: 32, delay: -8 },
  { top: '62%', left: '-6%', size: 360, dur: 28, delay: -15 },
  { top: '-10%', left: '64%', size: 380, dur: 30, delay: -4 },
];

const PetalSvg: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 24 24" className="w-full h-full">
    <path d="M12 2C7 6 4 11 6 16c1.5 3.6 5 6 6 6s4.5-2.4 6-6c2-5-1-10-6-14z" fill={color} />
    <path d="M12 5c-.6 5-.6 10 0 15" stroke="rgba(255,255,255,0.45)" strokeWidth="0.8" fill="none" />
  </svg>
);
const HeartSvg: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 24 24" className="w-full h-full">
    <path d="M12 21s-7.5-4.6-10-9.3C.3 8.4 2.2 4 6.3 4c2.4 0 4 1.4 5.7 3.3C13.7 5.4 15.3 4 17.7 4 21.8 4 23.7 8.4 22 11.7 19.5 16.4 12 21 12 21z" fill={color} />
  </svg>
);
const RingsSvg: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 48 32" className="w-full h-full" fill="none" stroke={color} strokeWidth="2.4">
    <circle cx="18" cy="18" r="10" />
    <circle cx="30" cy="18" r="10" />
    <path d="M15 6.5l3-3.5 3 3.5-3 2.8z" fill={color} stroke="none" />
  </svg>
);
const SparkleSvg: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 24 24" className="w-full h-full">
    <path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z" fill={color} />
  </svg>
);

/**
 * Animated wedding backdrop behind the entry (envelope) screen: drifting light, falling rose
 * petals, rising hearts, floating wedding rings and twinkling sparkles in the template's colours.
 */
export const CoverBackdrop: React.FC<CoverBackdropProps> = ({ theme, fallbackColor = '#FAF6F0' }) => {
  const dark = Boolean(theme?.dark);
  const accent = theme?.seal || '#B48B47';
  const soft = theme?.particleColor || '#F2C4D0';
  const glow = theme?.glow || '#F3D58F';
  const base = theme ? (dark ? theme.paperDeep : theme.paper) : fallbackColor;
  const deep = theme ? (dark ? theme.paperDeep : theme.paperMid) : fallbackColor;
  const tones = [soft, accent, glow];
  const mix = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, transparent)`;

  return (
    <div aria-hidden="true" className="cbd-root fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* base wash */}
      <div
        className="absolute inset-0"
        style={{
          background: dark
            ? `radial-gradient(120% 90% at 50% 40%, color-mix(in srgb, ${base} 70%, #ffffff 8%) 0%, color-mix(in srgb, ${deep} 80%, #000 20%) 70%, color-mix(in srgb, ${deep} 55%, #000 45%) 100%)`
            : `radial-gradient(120% 90% at 50% 40%, #FFFFFF 0%, ${base} 45%, color-mix(in srgb, ${deep} 85%, ${accent} 15%) 100%)`,
        }}
      />

      {/* drifting light orbs */}
      {ORBS.map((o, i) => (
        <span
          key={`orb-${i}`}
          className="cbd-orb absolute rounded-full"
          style={{
            top: o.top,
            left: o.left,
            width: o.size,
            height: o.size,
            background: `radial-gradient(circle, ${mix(i % 2 ? accent : glow, dark ? 34 : 26)} 0%, transparent 68%)`,
            animationDuration: `${o.dur}s`,
            animationDelay: `${o.delay}s`,
          }}
        />
      ))}

      {/* faint lattice of light rays from the centre */}
      <div
        className="cbd-rays absolute -inset-1/4"
        style={{
          background: `repeating-conic-gradient(from 0deg at 50% 45%, ${mix(glow, dark ? 8 : 9)} 0deg 4deg, transparent 4deg 18deg)`,
          maskImage: 'radial-gradient(circle at 50% 45%, black 0%, transparent 55%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 45%, black 0%, transparent 55%)',
        }}
      />

      {/* twinkling sparkles */}
      {SPARKLES.map((s, i) => (
        <span
          key={`sp-${i}`}
          className="cbd-twinkle absolute"
          style={{
            top: `${s.top}%`,
            left: `${s.left}%`,
            width: s.size,
            height: s.size,
            animationDuration: `${s.dur}s`,
            animationDelay: `${s.delay}s`,
          }}
        >
          <SparkleSvg color={i % 3 ? glow : '#FFFFFF'} />
        </span>
      ))}

      {/* falling rose petals */}
      {PETALS.map((p, i) => (
        <span
          key={`pe-${i}`}
          className="cbd-fall absolute top-0"
          style={
            {
              left: `${p.left}%`,
              width: p.size,
              height: p.size,
              animationDuration: `${p.dur}s`,
              animationDelay: `${p.delay}s`,
              '--cbd-drift': `${p.drift}px`,
              '--cbd-spin': `${p.spin}deg`,
              opacity: dark ? 0.85 : 0.9,
            } as React.CSSProperties
          }
        >
          <PetalSvg color={mix(tones[p.tone], 80)} />
        </span>
      ))}

      {/* rising hearts */}
      {HEARTS.map((h, i) => (
        <span
          key={`he-${i}`}
          className="cbd-rise absolute bottom-0"
          style={
            {
              left: `${h.left}%`,
              width: h.size,
              height: h.size,
              animationDuration: `${h.dur}s`,
              animationDelay: `${h.delay}s`,
              '--cbd-drift': `${h.drift}px`,
            } as React.CSSProperties
          }
        >
          <HeartSvg color={mix(tones[(h.tone + 1) % 3], 70)} />
        </span>
      ))}

      {/* floating wedding rings */}
      {RINGS.map((r, i) => (
        <span
          key={`ri-${i}`}
          className="cbd-rise cbd-ring absolute bottom-0"
          style={
            {
              left: `${r.left}%`,
              width: r.size * 1.5,
              height: r.size,
              animationDuration: `${r.dur}s`,
              animationDelay: `${r.delay}s`,
              '--cbd-drift': `${r.drift}px`,
            } as React.CSSProperties
          }
        >
          <RingsSvg color={mix(dark ? glow : accent, 75)} />
        </span>
      ))}

      {/* soft vignette keeps the eye on the envelope */}
      <div
        className="absolute inset-0"
        style={{
          background: dark
            ? 'radial-gradient(75% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.38) 100%)'
            : `radial-gradient(75% 70% at 50% 50%, transparent 60%, ${mix(accent, 14)} 100%)`,
        }}
      />
    </div>
  );
};

export default CoverBackdrop;
