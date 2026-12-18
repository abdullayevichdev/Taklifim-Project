import React, { useMemo } from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { MotionSections, MotionShell, motionLabels, mxDateLine, mxRand } from '../motion/MotionKit';

const CandleBackdrop: React.FC = () => {
  const bokeh = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const r = (k: number) => mxRand(i * 31 + k + 35);
        return {
          left: `${r(1) * 92}%`,
          top: `${6 + (i / 14) * 88}%`,
          size: 40 + Math.round(r(2) * 90),
          dur: `${12 + r(3) * 10}s`,
          delay: `${-r(4) * 14}s`,
          o: 0.35 + r(5) * 0.45,
        };
      }),
    []
  );
  const embers = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const r = (k: number) => mxRand(i * 7 + k + 350);
        return {
          left: `${r(1) * 96}%`,
          top: `${10 + (i / 18) * 86}%`,
          dur: `${6 + r(2) * 5}s`,
          delay: `${-r(3) * 8}s`,
          sway: `${Math.round(r(4) * 40 - 20)}px`,
        };
      }),
    []
  );
  return (
    <>
      <div className="mx-abs inset-0" style={{ background: 'radial-gradient(120% 60% at 50% 8%, #3A1C08 0%, #1E0E05 45%, #130904 100%)' }} />
      {bokeh.map((b, i) => (
        <span
          key={i}
          className="mx-bokeh mx-rise"
          style={
            {
              left: b.left,
              top: b.top,
              width: b.size,
              height: b.size,
              '--mx-dur': b.dur,
              '--mx-delay': b.delay,
              '--mx-d': '260px',
              '--mx-o': b.o,
              '--mx-sway': '10px',
            } as React.CSSProperties
          }
        />
      ))}
      {embers.map((e, i) => (
        <span
          key={i}
          className="mx-ember mx-rise"
          style={
            {
              left: e.left,
              top: e.top,
              '--mx-dur': e.dur,
              '--mx-delay': e.delay,
              '--mx-sway': e.sway,
              '--mx-d': '320px',
            } as React.CSSProperties
          }
        />
      ))}
      <div className="mx-abs inset-0" style={{ background: 'radial-gradient(90% 70% at 50% 40%, transparent 50%, rgba(8,3,1,0.6) 100%)' }} />
    </>
  );
};

const Candle: React.FC<{ x: number; h: number; flame: string }> = ({ x, h, flame }) => (
  <g transform={`translate(${x} 0)`}>
    <circle className="mx-candle-halo" cx="0" cy={96 - h - 14} r="22" fill="url(#mx-candle-halo)" />
    <rect x="-9" y={96 - h} width="18" height={h} rx="3" fill="url(#mx-candle-wax)" />
    <path d={`M-9 ${100 - h} C -4 ${104 - h}, 4 ${104 - h}, 9 ${100 - h}`} fill="#FFF6E5" opacity="0.8" />
    <line x1="0" y1={96 - h} x2="0" y2={92 - h} stroke="#3A2410" strokeWidth="1.2" />
    <path className={`mx-flame ${flame}`} d={`M0 ${70 - h} C 7 ${80 - h}, 6 ${89 - h}, 0 ${93 - h} C -6 ${89 - h}, -7 ${80 - h}, 0 ${70 - h} Z`} fill="url(#mx-candle-flame)" />
  </g>
);

export const Template35_Candlelight: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, language, musicPlayer, headingFont } = props;
  const L = motionLabels(language);
  const accent = props.primaryColor;

  return (
    <MotionShell className="mx-t35" bg={props.bgColor} textClass="text-white" musicPlayer={musicPlayer} backdrop={<CandleBackdrop />}>
      <div className="taklifim-tpl-hero-card-spacious taklifim-tpl-hero-card mx-candle-card text-center space-y-6">
        <svg viewBox="-70 0 140 100" className="w-40 mx-auto -mt-2" aria-hidden="true">
          <defs>
            <radialGradient id="mx-candle-halo">
              <stop offset="0" stopColor="#FFC46B" stopOpacity="0.75" />
              <stop offset="1" stopColor="#FF8A2A" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="mx-candle-wax" x1="0" x2="1">
              <stop offset="0" stopColor="#E9D6B6" />
              <stop offset="0.5" stopColor="#FFF4DE" />
              <stop offset="1" stopColor="#D9C09A" />
            </linearGradient>
            <linearGradient id="mx-candle-flame" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFF7D6" />
              <stop offset="0.55" stopColor="#FFC24A" />
              <stop offset="1" stopColor="#FF7A1A" />
            </linearGradient>
          </defs>
          <Candle x={-38} h={34} flame="f2" />
          <Candle x={0} h={50} flame="" />
          <Candle x={38} h={28} flame="f3" />
        </svg>

        <div className="taklifim-tpl-eyebrow uppercase font-semibold text-[#F2B266]" style={{ fontFamily: 'var(--font-ui)' }}>
          {invitation.eventType || L.wedding}
        </div>

        <div className="mx-candle-title mx-grad-title">
          <TemplateFitTitle
            text={invitation.hostNames}
            className="font-semibold italic"
            style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
          />
        </div>

        <div className="w-[78%] max-w-[17rem] mx-auto">
          <SharedCoverPhoto
            src={invitation.coverImage}
            alt={invitation.hostNames}
            className="mx-candle-photo relative overflow-hidden aspect-[4/5] w-full"
            partner1Name={invitation.partner1Name}
            partner2Name={invitation.partner2Name}
            hostNames={invitation.hostNames}
            primaryColor="#F2B266"
            isDarkTheme
          />
        </div>

        {invitation.invitationQuote && (
          <p className="italic text-sm text-[#F6E3C8]/90 max-w-md mx-auto leading-relaxed">{invitation.invitationQuote}</p>
        )}

        <div className="taklifim-tpl-date-pill inline-flex items-center gap-2 rounded-full bg-[#F2B266]/12 border border-[#F2B266]/45 text-[#FFE6BF]">
          {mxDateLine(invitation.eventDate, invitation.startTime)}
        </div>
      </div>

      <MotionSections p={props} accent={accent} dark messageClass="mx-candle-card" messageTextClass="text-[#F6E7D2]/95" />
    </MotionShell>
  );
};
