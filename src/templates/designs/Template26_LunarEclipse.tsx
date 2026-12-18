import React, { useMemo } from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { MotionSections, MotionShell, motionLabels, mxStarShadows } from '../motion/MotionKit';

const LunarBackdrop: React.FC = () => {
  const a = useMemo(() => mxStarShadows(90, 26), []);
  const b = useMemo(() => mxStarShadows(50, 260, 'rgba(200,214,255,0.95)'), []);
  return (
    <>
      <div className="mx-abs inset-0" style={{ background: 'radial-gradient(120% 70% at 50% 0%, #161B3D 0%, #090B1F 50%, #04050E 100%)' }} />
      <div
        className="mx-abs mx-pulse"
        style={{ top: '30%', left: '-30%', width: '90%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle, rgba(90,80,200,0.22), transparent 62%)', animationDuration: '9s' }}
      />
      <div
        className="mx-abs mx-pulse"
        style={{ top: '64%', left: '45%', width: '85%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle, rgba(60,120,220,0.18), transparent 62%)', animationDuration: '11s', animationDelay: '-4s' }}
      />
      <div className="mx-stars" style={{ boxShadow: a }} />
      <div className="mx-stars mx-twinkle" style={{ boxShadow: b }} />
      <span className="mx-shoot" style={{ top: '9%', left: '78%' }} />
      <span className="mx-shoot" style={{ top: '46%', left: '92%', animationDelay: '-4.5s', animationDuration: '11s' }} />
      <span className="mx-shoot" style={{ top: '74%', left: '70%', animationDelay: '-2s', animationDuration: '13s' }} />
    </>
  );
};

export const Template26_LunarEclipse: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, language, musicPlayer, headingFont } = props;
  const L = motionLabels(language);
  const accent = props.primaryColor;

  return (
    <MotionShell className="mx-t26" bg={props.bgColor} textClass="text-white" musicPlayer={musicPlayer} backdrop={<LunarBackdrop />}>
      <div className="taklifim-tpl-hero-card-spacious taklifim-tpl-hero-card mx-glass mx-ring mx-lunar-card text-center space-y-6">
        <div className="relative w-[120px] h-[120px] mx-auto" aria-hidden="true">
          <div className="mx-corona" />
          <div className="mx-moon">
            <div className="mx-moon-shadow" />
          </div>
        </div>

        <div className="taklifim-tpl-eyebrow uppercase font-semibold text-[#C8D3FF]" style={{ fontFamily: 'var(--font-ui)' }}>
          {invitation.eventType || L.wedding}
        </div>

        <div className="mx-lunar-title mx-grad-title">
          <TemplateFitTitle
            text={invitation.hostNames}
            className="font-semibold tracking-[0.03em]"
            style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
          />
        </div>

        <p className="text-[11px] uppercase tracking-[0.34em] text-[#AEB9E8]" style={{ fontFamily: 'var(--font-ui)' }}>
          {L.together}
        </p>

        <div className="w-[70%] max-w-[15rem] mx-auto">
          <SharedCoverPhoto
            src={invitation.coverImage}
            alt={invitation.hostNames}
            className="mx-lunar-photo relative overflow-hidden aspect-square w-full"
            partner1Name={invitation.partner1Name}
            partner2Name={invitation.partner2Name}
            hostNames={invitation.hostNames}
            primaryColor="#C8D3FF"
            isDarkTheme
          />
        </div>

        {invitation.invitationQuote && (
          <p className="italic text-sm text-white/80 max-w-md mx-auto leading-relaxed">{invitation.invitationQuote}</p>
        )}

        <div className="grid grid-cols-2 max-w-xs mx-auto rounded-2xl overflow-hidden border border-[#C8D3FF]/30">
          <div className="px-3 py-2.5 bg-white/5">
            <div className="text-[9px] uppercase tracking-[0.25em] text-[#AEB9E8]" style={{ fontFamily: 'var(--font-ui)' }}>
              {L.saveTheDate}
            </div>
            <div className="text-sm font-semibold text-white mt-0.5 break-words">{invitation.eventDate}</div>
          </div>
          <div className="px-3 py-2.5 bg-white/10 border-l border-[#C8D3FF]/30 flex items-center justify-center">
            <div className="text-lg font-semibold text-white">{invitation.startTime}</div>
          </div>
        </div>
      </div>

      <MotionSections p={props} accent={accent} dark messageClass="rounded-3xl mx-glass" messageTextClass="text-white/90" />
    </MotionShell>
  );
};
