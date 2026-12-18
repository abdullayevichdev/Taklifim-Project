import React, { useMemo } from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { MotionSections, MotionShell, motionLabels, mxDateLine, mxRand } from '../motion/MotionKit';

/** A row of lavender sprigs that sway from their stems. */
const SprigRow: React.FC<{ className?: string; style?: React.CSSProperties; seed: number }> = ({ className = '', style, seed }) => {
  const sprigs = useMemo(
    () =>
      Array.from({ length: 11 }, (_, i) => {
        const r = (k: number) => mxRand(seed + i * 5 + k);
        return { x: 14 + i * 34 + r(1) * 10, h: 70 + r(2) * 50, delay: -r(3) * 5, dur: 4 + r(4) * 3 };
      }),
    [seed]
  );
  return (
    <svg viewBox="0 0 400 140" preserveAspectRatio="xMidYMax meet" className={className} style={style} aria-hidden="true">
      {sprigs.map((s, i) => (
        <g key={i} className="mx-sprig" style={{ animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s` }}>
          <path d={`M${s.x} 140 C ${s.x - 3} ${140 - s.h * 0.5}, ${s.x + 3} ${140 - s.h * 0.8}, ${s.x} ${140 - s.h}`} stroke="#8AA37B" strokeWidth="1.6" fill="none" />
          {Array.from({ length: 7 }, (_, k) => (
            <ellipse
              key={k}
              cx={s.x + (k % 2 === 0 ? -2.4 : 2.4)}
              cy={140 - s.h + 4 + k * 5.2}
              rx="3"
              ry="4.4"
              fill={k < 2 ? '#C7A6EC' : '#9E78D6'}
              opacity={0.95 - k * 0.06}
            />
          ))}
        </g>
      ))}
    </svg>
  );
};

const LavenderBackdrop: React.FC = () => {
  const motes = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const r = (k: number) => mxRand(i * 19 + k + 31);
        return {
          left: `${r(1) * 94}%`,
          top: `${12 + (i / 12) * 82}%`,
          dur: `${9 + r(2) * 6}s`,
          delay: `${-r(3) * 10}s`,
          sway: `${Math.round(r(4) * 40 - 20)}px`,
        };
      }),
    []
  );
  return (
    <>
      <div className="mx-abs inset-0" style={{ background: 'linear-gradient(180deg, #EFE6FA 0%, #F7F2FC 40%, #F3EDFA 75%, #ECE2F7 100%)' }} />
      <div className="mx-fog" style={{ top: '-80px' }} />
      <div className="mx-fog" style={{ top: '24%', animationDelay: '-7s', animationDuration: '26s' }} />
      <div className="mx-fog" style={{ top: '52%', animationDelay: '-13s' }} />
      <div className="mx-fog" style={{ top: '80%', animationDelay: '-4s', animationDuration: '24s' }} />
      <SprigRow className="mx-abs left-0 w-full" style={{ top: '120px', height: 130, opacity: 0.55, transform: 'scaleY(-1)' }} seed={7} />
      <SprigRow className="mx-abs left-0 bottom-0 w-full" style={{ height: 170, opacity: 0.85 }} seed={31} />
      {motes.map((m, i) => (
        <span
          key={i}
          className="mx-abs mx-rise w-1.5 h-1.5 rounded-full"
          style={
            {
              left: m.left,
              top: m.top,
              background: '#FFFFFF',
              boxShadow: '0 0 10px rgba(180,140,230,0.9)',
              '--mx-dur': m.dur,
              '--mx-delay': m.delay,
              '--mx-sway': m.sway,
              '--mx-d': '300px',
              '--mx-o': 0.9,
            } as React.CSSProperties
          }
        />
      ))}
    </>
  );
};

export const Template31_LavenderMist: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, language, musicPlayer, headingFont } = props;
  const L = motionLabels(language);
  const accent = props.primaryColor;

  return (
    <MotionShell className="mx-t31" bg={props.bgColor} textClass="text-[#33264D]" musicPlayer={musicPlayer} backdrop={<LavenderBackdrop />}>
      <div className="taklifim-tpl-hero-card-spacious taklifim-tpl-hero-card mx-glass-light mx-lav-card text-center space-y-6">
        <div className="taklifim-tpl-eyebrow uppercase font-semibold text-[#8E6CC9]" style={{ fontFamily: 'var(--font-ui)' }}>
          {invitation.eventType || L.wedding}
        </div>

        <div className="relative w-[64%] max-w-[14rem] mx-auto">
          <svg viewBox="0 0 100 125" className="absolute -inset-[9%] w-[118%] h-[118%] mx-spin-slow" style={{ animationDuration: '50s' }} aria-hidden="true">
            <ellipse cx="50" cy="62.5" rx="48" ry="60" fill="none" stroke="#A884DC" strokeWidth="0.8" strokeDasharray="0.6 3.2" strokeLinecap="round" />
          </svg>
          <SharedCoverPhoto
            src={invitation.coverImage}
            alt={invitation.hostNames}
            className="mx-lav-photo relative overflow-hidden aspect-[4/5] w-full"
            partner1Name={invitation.partner1Name}
            partner2Name={invitation.partner2Name}
            hostNames={invitation.hostNames}
            primaryColor="#8E6CC9"
          />
        </div>

        <div className="mx-lav-title mx-grad-title">
          <TemplateFitTitle
            text={invitation.hostNames}
            className="font-semibold italic"
            style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
          />
        </div>

        {invitation.invitationQuote && (
          <p className="italic text-sm text-[#4E3F66] max-w-md mx-auto leading-relaxed">{invitation.invitationQuote}</p>
        )}

        <div className="flex items-center justify-center gap-3">
          <span className="w-8 h-px bg-[#B58BD6]" aria-hidden="true" />
          <span className="text-[15px] font-semibold text-[#4E3A7A] tracking-wide">{mxDateLine(invitation.eventDate, invitation.startTime, '·')}</span>
          <span className="w-8 h-px bg-[#B58BD6]" aria-hidden="true" />
        </div>
      </div>

      <MotionSections p={props} accent={accent} dark={false} messageClass="rounded-[2rem] mx-glass-light" messageTextClass="text-[#3F3157]" />
    </MotionShell>
  );
};
