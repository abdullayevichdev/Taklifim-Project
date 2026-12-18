import React from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { MotionSections, MotionShell, motionLabels } from '../motion/MotionKit';

const BLOBS = [
  { top: '-70px', left: '-24%', width: '78%', delay: '0s', dur: '15s' },
  { top: '14%', left: '58%', width: '62%', delay: '-4s', dur: '13s' },
  { top: '42%', left: '-30%', width: '70%', delay: '-8s', dur: '17s' },
  { top: '66%', left: '54%', width: '66%', delay: '-2s', dur: '14s' },
  { top: '88%', left: '-10%', width: '58%', delay: '-6s', dur: '16s' },
];

const PearlBackdrop: React.FC = () => (
  <>
    <div
      className="mx-abs inset-0"
      style={{ background: 'linear-gradient(170deg, #FBF7FE 0%, #F3EEFB 40%, #EEF6FB 75%, #F8F3FC 100%)' }}
    />
    {BLOBS.map((b, i) => (
      <div
        key={i}
        className="mx-pearl-blob"
        style={{ top: b.top, left: b.left, width: b.width, animationDelay: b.delay, animationDuration: b.dur }}
      />
    ))}
    <div className="mx-abs inset-0" style={{ background: 'rgba(250,247,253,0.35)' }} />
  </>
);

export const Template22_LiquidPearl: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, language, musicPlayer, headingFont } = props;
  const L = motionLabels(language);
  const accent = props.primaryColor;

  return (
    <MotionShell className="mx-t22" bg={props.bgColor} textClass="text-[#2E2645]" musicPlayer={musicPlayer} backdrop={<PearlBackdrop />}>
      <div className="taklifim-tpl-hero-card text-center space-y-7">
        <div className="mx-float-y w-[78%] max-w-[17rem] mx-auto">
          <SharedCoverPhoto
            src={invitation.coverImage}
            alt={invitation.hostNames}
            className="mx-pearl-photo relative overflow-hidden aspect-[4/5] w-full"
            partner1Name={invitation.partner1Name}
            partner2Name={invitation.partner2Name}
            hostNames={invitation.hostNames}
            primaryColor="#9A7BD0"
          />
        </div>

        <div className="mx-glass-light mx-sheen rounded-[2.25rem] px-5 py-7 sm:px-8 space-y-5">
          <div className="taklifim-tpl-eyebrow uppercase font-semibold text-[#8B6DB8]" style={{ fontFamily: 'var(--font-ui)' }}>
            {invitation.eventType || L.wedding}
          </div>
          <div className="mx-pearl-title mx-grad-title">
            <TemplateFitTitle
              text={invitation.hostNames}
              className="font-semibold"
              style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
            />
          </div>
          {invitation.invitationQuote && (
            <p className="italic text-sm text-[#4A4062] max-w-md mx-auto leading-relaxed">{invitation.invitationQuote}</p>
          )}
          <div className="mx-pearl-bar mx-auto inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full px-5 py-2.5 border border-white shadow-[0_8px_24px_-12px_rgba(140,110,200,0.5)]">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#7D66A8] font-semibold" style={{ fontFamily: 'var(--font-ui)' }}>
              {L.saveTheDate}
            </span>
            <span className="text-sm font-semibold text-[#2E2645]">
              {[invitation.eventDate, invitation.startTime].filter(Boolean).join(' · ')}
            </span>
          </div>
        </div>
      </div>

      <MotionSections
        p={props}
        accent={accent}
        dark={false}
        messageClass="rounded-[2rem] mx-glass-light"
        messageTextClass="text-[#3B3352]"
      />
    </MotionShell>
  );
};
