import React, { useMemo } from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { MotionSections, MotionShell, motionLabels } from '../motion/MotionKit';

const CinemaBackdrop: React.FC = () => (
  <>
    <div className="mx-abs inset-0" style={{ background: 'radial-gradient(110% 60% at 50% 0%, #3A0812 0%, #200409 45%, #120205 100%)' }} />
    <div className="mx-spot" />
    <div className="mx-curtain" style={{ left: 0 }} />
    <div className="mx-curtain is-right" />
    <div
      className="mx-abs inset-x-0 top-0 h-[70px]"
      style={{ background: 'repeating-linear-gradient(90deg, #7A0F22 0 18px, #A0192F 18px 30px)', boxShadow: '0 10px 24px rgba(0,0,0,0.55)', borderBottom: '3px solid #D9A843' }}
    />
    <div className="mx-grain" />
  </>
);

/** Marquee bulbs placed around the card perimeter (percent positions). */
function useBulbs(perSide: number, perEdge: number) {
  return useMemo(() => {
    const out: Array<{ left: string; top: string; odd: boolean }> = [];
    let k = 0;
    for (let i = 0; i <= perEdge; i++) {
      const x = `${(i / perEdge) * 100}%`;
      out.push({ left: x, top: '0%', odd: k++ % 2 === 1 });
      out.push({ left: x, top: '100%', odd: k++ % 2 === 1 });
    }
    for (let i = 1; i < perSide; i++) {
      const y = `${(i / perSide) * 100}%`;
      out.push({ left: '0%', top: y, odd: k++ % 2 === 1 });
      out.push({ left: '100%', top: y, odd: k++ % 2 === 1 });
    }
    return out;
  }, [perSide, perEdge]);
}

export const Template30_VelvetCinema: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, language, musicPlayer, headingFont } = props;
  const L = motionLabels(language);
  const accent = props.primaryColor;
  const bulbs = useBulbs(12, 8);

  return (
    <MotionShell className="mx-t30" bg={props.bgColor} textClass="text-white" musicPlayer={musicPlayer} backdrop={<CinemaBackdrop />}>
      <div className="taklifim-tpl-hero-card-spacious taklifim-tpl-hero-card mx-marquee-card relative text-center space-y-6">
        <div className="absolute inset-[10px] pointer-events-none" aria-hidden="true">
          {bulbs.map((b, i) => (
            <span key={i} className={`mx-bulb ${b.odd ? 'is-odd' : ''}`} style={{ left: b.left, top: b.top }} />
          ))}
        </div>

        <div className="text-[#E9C46A] tracking-[0.5em] text-xs" aria-hidden="true">
          ★ ★ ★
        </div>

        <div className="taklifim-tpl-eyebrow uppercase font-bold text-[#F6DFA0]" style={{ fontFamily: 'var(--font-ui)' }}>
          {invitation.eventType || L.wedding}
        </div>

        <div className="mx-cinema-title mx-grad-title">
          <TemplateFitTitle
            text={invitation.hostNames}
            className="font-bold uppercase tracking-[0.05em]"
            style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
          />
        </div>

        <div className="mx-film w-[84%] max-w-[19rem] mx-auto shadow-[0_24px_50px_-18px_rgba(0,0,0,0.8)]">
          <SharedCoverPhoto
            src={invitation.coverImage}
            alt={invitation.hostNames}
            className="relative overflow-hidden aspect-[16/11] w-full"
            partner1Name={invitation.partner1Name}
            partner2Name={invitation.partner2Name}
            hostNames={invitation.hostNames}
            primaryColor="#E9C46A"
            isDarkTheme
          />
        </div>

        {invitation.invitationQuote && (
          <p className="italic text-sm text-[#F6E7C8]/90 max-w-md mx-auto leading-relaxed">{invitation.invitationQuote}</p>
        )}

        <div className="mx-ticket inline-flex items-stretch mx-auto font-semibold shadow-[0_14px_30px_-14px_rgba(233,196,106,0.7)]">
          <span className="px-5 py-2.5 text-sm break-words">{invitation.eventDate}</span>
          {invitation.startTime && (
            <span className="px-5 py-2.5 text-sm border-l-2 border-dashed border-[#3A0A12]/40">{invitation.startTime}</span>
          )}
        </div>
      </div>

      <MotionSections
        p={props}
        accent={accent}
        dark
        messageClass="rounded-2xl bg-[#1E0409]/85 border border-[#D9A843]/40"
        messageTextClass="text-[#F6E7C8]/95"
      />
    </MotionShell>
  );
};
