import React, { useMemo } from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { MotionSections, MotionShell, motionLabels, mxDateLine, mxRand } from '../motion/MotionKit';

const Leaf: React.FC<{ x: number; y: number; a: number; s?: number; fill?: string }> = ({ x, y, a, s = 1, fill = '#2F6B45' }) => (
  <path
    d="M0 0 C 6 -6, 16 -6, 22 0 C 16 6, 6 6, 0 0 Z"
    fill={fill}
    transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}
  />
);

const Vine: React.FC<{ x: string; len: number; delay: string; flip?: boolean }> = ({ x, len, delay, flip }) => (
  <div className="mx-abs mx-vine" style={{ left: x, top: 0, animationDelay: delay }}>
    <svg width="60" height={len} viewBox={`0 0 60 ${len}`} style={{ transform: flip ? 'scaleX(-1)' : undefined }} aria-hidden="true">
      <path d={`M30 0 C 20 ${len * 0.3}, 40 ${len * 0.6}, 28 ${len}`} stroke="#2A5A3B" strokeWidth="2" fill="none" />
      {Array.from({ length: Math.floor(len / 26) }, (_, i) => (
        <Leaf key={i} x={30 + (i % 2 === 0 ? -2 : 2)} y={14 + i * 26} a={i % 2 === 0 ? 150 : 30} s={0.8 + (i % 3) * 0.12} fill={i % 2 ? '#2F6B45' : '#3C8257'} />
      ))}
    </svg>
  </div>
);

const FIREFLY_PATHS = ['mx-fly-a', 'mx-fly-b', 'mx-fly-c'];

const FireflyBackdrop: React.FC = () => {
  const flies = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const r = (k: number) => mxRand(i * 13 + k + 33);
        return {
          left: `${4 + r(1) * 90}%`,
          top: `${4 + (i / 22) * 90 + r(2) * 3}%`,
          path: FIREFLY_PATHS[i % 3],
          dur: `${9 + r(3) * 8}s`,
          blink: `${1.8 + r(4) * 2.2}s`,
          delay: `${-r(5) * 8}s`,
        };
      }),
    []
  );
  return (
    <>
      <div className="mx-abs inset-0" style={{ background: 'radial-gradient(120% 60% at 50% 0%, #123524 0%, #0A2116 45%, #06120C 100%)' }} />
      <div
        className="mx-abs inset-x-0 bottom-0 h-[260px]"
        style={{ background: 'linear-gradient(to top, rgba(160,220,170,0.12), transparent)' }}
      />
      <Vine x="2%" len={230} delay="0s" />
      <Vine x="14%" len={150} delay="-2s" flip />
      <Vine x="72%" len={190} delay="-1s" flip />
      <Vine x="86%" len={260} delay="-3s" />
      {flies.map((f, i) => (
        <span
          key={i}
          className="mx-fly"
          style={
            {
              left: f.left,
              top: f.top,
              '--mx-path': f.path,
              '--mx-dur': f.dur,
              '--mx-blink': f.blink,
              '--mx-delay': f.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </>
  );
};

const Wreath: React.FC = () => (
  <svg viewBox="-60 -60 120 120" className="absolute -inset-[14%] w-[128%] h-[128%] mx-spin-slow" style={{ animationDuration: '70s' }} aria-hidden="true">
    {Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * 360;
      return (
        <g key={i} transform={`rotate(${a}) translate(0 -53)`}>
          <Leaf x={-6} y={0} a={i % 2 ? -20 : 20} s={0.55} fill={i % 2 ? '#3C8257' : '#5FA371'} />
        </g>
      );
    })}
    {Array.from({ length: 8 }, (_, i) => (
      <circle key={i} cx={Math.cos((i / 8) * Math.PI * 2) * 53} cy={Math.sin((i / 8) * Math.PI * 2) * 53} r="1.8" fill="#FFE45C" opacity="0.9" />
    ))}
  </svg>
);

export const Template33_FireflyGarden: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, language, musicPlayer, headingFont } = props;
  const L = motionLabels(language);
  const accent = props.primaryColor;

  return (
    <MotionShell className="mx-t33" bg={props.bgColor} textClass="text-white" musicPlayer={musicPlayer} backdrop={<FireflyBackdrop />}>
      <div className="taklifim-tpl-hero-card-spacious taklifim-tpl-hero-card mx-firefly-card text-center space-y-7">
        <div className="taklifim-tpl-eyebrow uppercase font-semibold text-[#FFE07A]" style={{ fontFamily: 'var(--font-ui)' }}>
          {invitation.eventType || L.wedding}
        </div>

        <div className="relative w-[58%] max-w-[13rem] mx-auto my-4">
          <Wreath />
          <SharedCoverPhoto
            src={invitation.coverImage}
            alt={invitation.hostNames}
            className="mx-firefly-photo relative overflow-hidden aspect-square w-full"
            partner1Name={invitation.partner1Name}
            partner2Name={invitation.partner2Name}
            hostNames={invitation.hostNames}
            primaryColor="#FFE07A"
            isDarkTheme
          />
        </div>

        <div className="mx-firefly-title mx-grad-title">
          <TemplateFitTitle
            text={invitation.hostNames}
            className="font-semibold"
            style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
          />
        </div>

        {invitation.invitationQuote && (
          <p className="italic text-sm text-[#E9F2D8]/85 max-w-md mx-auto leading-relaxed">{invitation.invitationQuote}</p>
        )}

        <div className="taklifim-tpl-date-pill inline-flex items-center gap-2 rounded-full bg-[#FFE07A]/10 border border-[#FFE07A]/40 text-[#FFF1B8]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FFE45C] shadow-[0_0_8px_#FFE45C] mx-twinkle" aria-hidden="true" />
          {mxDateLine(invitation.eventDate, invitation.startTime)}
        </div>
      </div>

      <MotionSections p={props} accent={accent} dark messageClass="mx-firefly-card" messageTextClass="text-[#EEF5E2]/95" />
    </MotionShell>
  );
};
