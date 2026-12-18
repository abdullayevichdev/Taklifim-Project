import React from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { MotionSections, MotionShell, motionLabels } from '../motion/MotionKit';

const NeonBackdrop: React.FC = () => (
  <>
    <div className="mx-abs inset-0" style={{ background: 'linear-gradient(180deg, #0B0418 0%, #12061F 45%, #07040D 100%)' }} />
    <div
      className="mx-neon-glow mx-pulse"
      style={{ top: '-260px', left: '-40%', background: 'radial-gradient(circle, rgba(255,46,140,0.38), transparent 62%)', animationDuration: '6s' }}
    />
    <div
      className="mx-neon-glow mx-pulse"
      style={{ top: '22%', left: '40%', background: 'radial-gradient(circle, rgba(61,242,255,0.22), transparent 60%)', animationDuration: '8s', animationDelay: '-3s' }}
    />
    <div
      className="mx-neon-glow mx-pulse"
      style={{ top: '62%', left: '-45%', background: 'radial-gradient(circle, rgba(140,70,255,0.26), transparent 60%)', animationDuration: '7s' }}
    />
    <div className="mx-neon-floor">
      <div className="mx-neon-grid">
        <div className="mx-neon-grid-move" />
      </div>
    </div>
    <div className="mx-scan" />
  </>
);

const NeonHeart: React.FC = () => (
  <svg viewBox="0 0 120 104" className="mx-neon-heart w-24 h-auto mx-auto" aria-hidden="true">
    <path d="M60 96 C 18 66, 6 44, 10 28 C 14 10, 38 4, 52 18 C 56 22, 58 26, 60 30 C 62 26, 64 22, 68 18 C 82 4, 106 10, 110 28 C 114 44, 102 66, 60 96 Z" />
  </svg>
);

export const Template24_NeonLove: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, language, musicPlayer, headingFont } = props;
  const L = motionLabels(language);
  const accent = props.primaryColor;

  return (
    <MotionShell className="mx-t24" bg={props.bgColor} textClass="text-white" musicPlayer={musicPlayer} backdrop={<NeonBackdrop />}>
      <div className="taklifim-tpl-hero-card-spacious taklifim-tpl-hero-card mx-neon-card text-center space-y-6">
        <NeonHeart />

        <div className="taklifim-tpl-eyebrow uppercase font-bold mx-neon-text-c" style={{ fontFamily: 'var(--font-ui)' }}>
          {invitation.eventType || L.wedding}
        </div>

        <div className="mx-neon-text" style={{ animation: 'mx-flicker 9s linear infinite' }}>
          <TemplateFitTitle
            text={invitation.hostNames}
            className="font-bold tracking-[0.03em]"
            style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
          />
        </div>

        <div className="w-[80%] max-w-[18rem] mx-auto">
          <SharedCoverPhoto
            src={invitation.coverImage}
            alt={invitation.hostNames}
            className="mx-neon-photo relative overflow-hidden aspect-[4/5] w-full"
            partner1Name={invitation.partner1Name}
            partner2Name={invitation.partner2Name}
            hostNames={invitation.hostNames}
            primaryColor="#FF4FA3"
            isDarkTheme
          />
        </div>

        {invitation.invitationQuote && (
          <p className="italic text-sm text-white/85 max-w-md mx-auto leading-relaxed">{invitation.invitationQuote}</p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2">
          {invitation.eventDate && (
            <span className="rounded-full border border-[#3DF2FF] px-4 py-1.5 text-sm font-semibold mx-neon-text-c shadow-[0_0_12px_rgba(61,242,255,0.45)]">
              {invitation.eventDate}
            </span>
          )}
          {invitation.startTime && (
            <span className="rounded-full border border-[#FF4FA3] px-4 py-1.5 text-sm font-semibold mx-neon-text shadow-[0_0_12px_rgba(255,79,163,0.45)]">
              {invitation.startTime}
            </span>
          )}
        </div>
      </div>

      <MotionSections
        p={props}
        accent={accent}
        dark
        messageClass="rounded-3xl bg-[#0D0618]/80 border border-[#FF4FA3]/40 shadow-[0_0_24px_rgba(255,79,163,0.18)]"
        messageTextClass="text-white/90"
      />
    </MotionShell>
  );
};
