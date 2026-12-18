import React, { useMemo } from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { MotionSections, MotionShell, motionLabels, mxDateLine, mxRand } from '../motion/MotionKit';

const Glint: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
    <path d="M10 0 C 11 7, 13 9, 20 10 C 13 11, 11 13, 10 20 C 9 13, 7 11, 0 10 C 7 9, 9 7, 10 0 Z" fill={color} />
  </svg>
);

const PrismBackdrop: React.FC = () => {
  const glints = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const r = (k: number) => mxRand(i * 23 + k + 32);
        const colors = ['#FFFFFF', '#B8D4FF', '#FFD1E6', '#D6C4FF'];
        return {
          left: `${r(1) * 94}%`,
          top: `${3 + (i / 16) * 92}%`,
          size: 10 + Math.round(r(2) * 14),
          delay: `${-r(3) * 4}s`,
          dur: `${2.8 + r(4) * 2.4}s`,
          color: colors[i % colors.length],
        };
      }),
    []
  );
  return (
    <>
      <div className="mx-abs inset-0" style={{ background: 'linear-gradient(180deg, #EEF3FF 0%, #F8FAFF 40%, #F3F0FF 75%, #EEF5FF 100%)' }} />
      <div className="mx-beam b1" />
      <div className="mx-beam b2" />
      <div className="mx-beam b3" />
      <div className="mx-beam b1" style={{ top: '45%', animationDelay: '-7s' }} />
      <div className="mx-beam b2" style={{ top: '45%', animationDelay: '-4s' }} />
      {glints.map((g, i) => (
        <span key={i} className="mx-glint" style={{ left: g.left, top: g.top, animationDelay: g.delay, animationDuration: g.dur }}>
          <Glint size={g.size} color={g.color} />
        </span>
      ))}
    </>
  );
};

export const Template32_CrystalPrism: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, language, musicPlayer, headingFont } = props;
  const L = motionLabels(language);
  const accent = props.primaryColor;

  return (
    <MotionShell className="mx-t32" bg={props.bgColor} textClass="text-[#1F2547]" musicPlayer={musicPlayer} backdrop={<PrismBackdrop />}>
      <div className="taklifim-tpl-hero-card-spacious taklifim-tpl-hero-card mx-glass-light mx-sheen rounded-[1.75rem] text-center space-y-6">
        <div className="taklifim-tpl-eyebrow uppercase font-semibold text-[#5B63C9]" style={{ fontFamily: 'var(--font-ui)' }}>
          ◇ {invitation.eventType || L.wedding} ◇
        </div>

        <div className="mx-prism-title mx-grad-title">
          <TemplateFitTitle
            text={invitation.hostNames}
            className="font-bold tracking-[0.02em]"
            style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
          />
        </div>

        <div className="w-[72%] max-w-[16rem] mx-auto drop-shadow-[0_18px_30px_rgba(90,100,200,0.3)]">
          <div className="mx-prism-frame">
          <SharedCoverPhoto
            src={invitation.coverImage}
            alt={invitation.hostNames}
            className="mx-prism-photo relative overflow-hidden aspect-square w-full bg-white"
            partner1Name={invitation.partner1Name}
            partner2Name={invitation.partner2Name}
            hostNames={invitation.hostNames}
            primaryColor="#6E7BFF"
          />
          </div>
        </div>

        {invitation.invitationQuote && (
          <p className="italic text-sm text-[#3B4170] max-w-md mx-auto leading-relaxed">{invitation.invitationQuote}</p>
        )}

        <div className="mx-ring inline-flex rounded-full" style={{ '--mx-ring-colors': '#FF8FB8, #FFD37A, #7FE3A6, #6EB8FF, #B585FF, #FF8FB8', '--mx-ring-w': '1.5px' } as React.CSSProperties}>
          <span className="taklifim-tpl-date-pill inline-flex items-center gap-2 rounded-full bg-white/80 text-[#2B3170]">
            {mxDateLine(invitation.eventDate, invitation.startTime)}
          </span>
        </div>
      </div>

      <MotionSections
        p={props}
        accent={accent}
        dark={false}
        messageClass="rounded-[1.75rem] mx-glass-light"
        messageTextClass="text-[#2E3463]"
      />
    </MotionShell>
  );
};
