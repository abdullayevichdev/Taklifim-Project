import React from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { MotionSections, MotionShell, motionLabels, mxDateLine } from '../motion/MotionKit';

const ORBS = [
  { top: '40px', left: '-14%', width: '46%', delay: '0s', dur: '12s' },
  { top: '150px', left: '72%', width: '34%', delay: '-3s', dur: '10s' },
  { top: '30%', left: '78%', width: '28%', delay: '-6s', dur: '13s' },
  { top: '46%', left: '-12%', width: '36%', delay: '-2s', dur: '11s' },
  { top: '68%', left: '70%', width: '40%', delay: '-5s', dur: '14s' },
  { top: '86%', left: '4%', width: '30%', delay: '-7s', dur: '12s' },
];

const RoseBackdrop: React.FC = () => (
  <>
    <div className="mx-abs inset-0" style={{ background: 'linear-gradient(165deg, #FFE7EE 0%, #FFF3F6 40%, #FDE3EC 75%, #FFEFF3 100%)' }} />
    {ORBS.map((o, i) => (
      <div
        key={i}
        className="mx-orb"
        style={{ top: o.top, left: o.left, width: o.width, maxWidth: 260, animationDelay: o.delay, animationDuration: o.dur }}
      />
    ))}
  </>
);

export const Template28_RoseLiquidGlass: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, language, musicPlayer, headingFont } = props;
  const L = motionLabels(language);
  const accent = props.primaryColor;

  return (
    <MotionShell className="mx-t28" bg={props.bgColor} textClass="text-[#3E1426]" musicPlayer={musicPlayer} backdrop={<RoseBackdrop />}>
      <div className="mx-glass-stack">
        <div className="mx-glass-panel p1" aria-hidden="true" />
        <div className="mx-glass-panel p2" aria-hidden="true" />
        <div className="taklifim-tpl-hero-card-spacious taklifim-tpl-hero-card mx-glass-light mx-sheen mx-rose-card text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/70 border border-white px-4 py-1.5 shadow-[0_6px_18px_-10px_rgba(184,50,95,0.5)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E0517E] mx-pulse" aria-hidden="true" />
            <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#B8325F]" style={{ fontFamily: 'var(--font-ui)' }}>
              {invitation.eventType || L.wedding}
            </span>
          </div>

          <div className="mx-rose-title mx-grad-title">
            <TemplateFitTitle
              text={invitation.hostNames}
              className="font-bold"
              style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
            />
          </div>

          <div className="relative w-[80%] max-w-[18rem] mx-auto">
            <SharedCoverPhoto
              src={invitation.coverImage}
              alt={invitation.hostNames}
              className="relative overflow-hidden aspect-[4/5] w-full rounded-[1.75rem] border border-white shadow-[0_26px_50px_-20px_rgba(184,50,95,0.55)]"
              partner1Name={invitation.partner1Name}
              partner2Name={invitation.partner2Name}
              hostNames={invitation.hostNames}
              primaryColor="#D9507F"
            />
            <div
              className="absolute inset-0 rounded-[1.75rem] pointer-events-none"
              style={{ background: 'linear-gradient(150deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 32%)' }}
              aria-hidden="true"
            />
          </div>

          {invitation.invitationQuote && (
            <p className="italic text-sm text-[#5C2A3E] max-w-md mx-auto leading-relaxed">{invitation.invitationQuote}</p>
          )}

          <div className="taklifim-tpl-date-pill inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E0517E] to-[#B8325F] text-white shadow-[0_12px_26px_-12px_rgba(184,50,95,0.8)]">
            {mxDateLine(invitation.eventDate, invitation.startTime)}
          </div>
        </div>
      </div>

      <MotionSections
        p={props}
        accent={accent}
        dark={false}
        messageClass="rounded-[2rem] mx-glass-light mx-sheen"
        messageTextClass="text-[#4A1D30]"
      />
    </MotionShell>
  );
};
