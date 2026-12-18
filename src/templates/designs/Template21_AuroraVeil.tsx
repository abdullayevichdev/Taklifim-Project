import React, { useMemo } from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { MotionSections, MotionShell, motionLabels, mxDateLine, mxStarShadows } from '../motion/MotionKit';

const AuroraBackdrop: React.FC = () => {
  const stars = useMemo(() => mxStarShadows(70, 21), []);
  const stars2 = useMemo(() => mxStarShadows(40, 121, 'rgba(185,255,240,0.85)'), []);
  return (
    <>
      <div
        className="mx-abs inset-0"
        style={{ background: 'radial-gradient(120% 60% at 50% 0%, #142A52 0%, #0A1230 45%, #060A18 100%)' }}
      />
      <div className="mx-stars" style={{ boxShadow: stars }} />
      <div className="mx-stars mx-twinkle" style={{ boxShadow: stars2, animationDuration: '4.6s' }} />
      <div className="mx-aur-band mx-aur-b1" />
      <div className="mx-aur-band mx-aur-b2" />
      <div className="mx-aur-band mx-aur-b3" />
      <div className="mx-aur-band mx-aur-b4" />
      <div
        className="mx-abs inset-x-0 bottom-0 h-1/3"
        style={{ background: 'linear-gradient(to top, rgba(6,10,24,0.9), transparent)' }}
      />
    </>
  );
};

export const Template21_AuroraVeil: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, language, musicPlayer, headingFont } = props;
  const L = motionLabels(language);
  const accent = props.primaryColor;

  return (
    <MotionShell className="mx-t21" bg={props.bgColor} textClass="text-white" musicPlayer={musicPlayer} backdrop={<AuroraBackdrop />}>
      <div className="taklifim-tpl-hero-card-spacious taklifim-tpl-hero-card mx-glass mx-sheen mx-ring mx-aur-hero text-center space-y-6">
        <div className="taklifim-tpl-eyebrow uppercase font-semibold text-[#B9FFF0]/90" style={{ fontFamily: 'var(--font-ui)' }}>
          {invitation.eventType || L.wedding}
        </div>

        <div className="mx-aur-title mx-grad-title">
          <TemplateFitTitle
            text={invitation.hostNames}
            className="font-semibold tracking-[0.02em]"
            style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
          />
        </div>

        <div className="flex items-center justify-center gap-3" aria-hidden="true">
          <span className="w-14 h-px bg-gradient-to-r from-transparent to-[#2EF2C1]" />
          <span className="w-2 h-2 rounded-full bg-[#2EF2C1] shadow-[0_0_12px_#2EF2C1] mx-pulse" />
          <span className="w-14 h-px bg-gradient-to-l from-transparent to-[#8B5CFF]" />
        </div>

        <div className="mx-float-y w-[68%] max-w-[15rem] mx-auto">
          <SharedCoverPhoto
            src={invitation.coverImage}
            alt={invitation.hostNames}
            className="mx-aur-photo relative overflow-hidden aspect-square w-full"
            partner1Name={invitation.partner1Name}
            partner2Name={invitation.partner2Name}
            hostNames={invitation.hostNames}
            primaryColor="#2EF2C1"
            isDarkTheme
          />
        </div>

        {invitation.invitationQuote && (
          <p className="italic text-sm text-white/85 max-w-md mx-auto leading-relaxed">{invitation.invitationQuote}</p>
        )}

        <div className="taklifim-tpl-date-pill inline-flex items-center gap-2 rounded-full mx-glass text-white tracking-wide">
          {mxDateLine(invitation.eventDate, invitation.startTime)}
        </div>
      </div>

      <MotionSections
        p={props}
        accent={accent}
        dark
        messageClass="rounded-3xl mx-glass"
        messageTextClass="text-white/90"
      />
    </MotionShell>
  );
};
