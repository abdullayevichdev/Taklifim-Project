import React from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { MotionSections, MotionShell, motionLabels, mxDateLine } from '../motion/MotionKit';

/** Eight-fold Islamic rosette built from rotated squares, circles and petals. */
const Rosette: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className = '', style }) => (
  <svg viewBox="-100 -100 200 200" className={className} style={style} aria-hidden="true">
    <g fill="none" stroke="#E6C46E" strokeWidth="0.9">
      {[0, 22.5, 45, 67.5].map((a) => (
        <rect key={a} x="-62" y="-62" width="124" height="124" transform={`rotate(${a})`} />
      ))}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <path key={a} d="M0 -88 C 14 -70, 14 -50, 0 -36 C -14 -50, -14 -70, 0 -88 Z" transform={`rotate(${a})`} />
      ))}
      <circle r="92" />
      <circle r="36" />
      <circle r="20" />
      {[0, 30, 60, 90, 120, 150].map((a) => (
        <line key={a} x1="-96" y1="0" x2="96" y2="0" transform={`rotate(${a})`} strokeOpacity="0.4" />
      ))}
    </g>
  </svg>
);

const Lantern: React.FC<{ left: string; drop: number; scale: number; delay: string }> = ({ left, drop, scale, delay }) => (
  <div className="mx-lantern" style={{ left, animationDelay: delay }}>
    <svg width={48 * scale} height={(drop + 92) * scale} viewBox={`0 0 48 ${drop + 92}`} aria-hidden="true">
      <line x1="24" y1="0" x2="24" y2={drop} stroke="#E6C46E" strokeWidth="1" strokeOpacity="0.7" />
      <g transform={`translate(0 ${drop})`}>
        <circle className="mx-lantern-glow" cx="24" cy="44" r="30" fill="url(#mx-lantern-glow)" />
        <path d="M18 0 H30 L34 8 H14 Z" fill="#C99A3B" />
        <path d="M14 8 H34 C 44 22, 44 54, 34 68 H14 C 4 54, 4 22, 14 8 Z" fill="#0E4A3A" stroke="#E6C46E" strokeWidth="1.4" />
        <path d="M24 12 C 30 26, 30 50, 24 64 C 18 50, 18 26, 24 12 Z" fill="#FFD98A" fillOpacity="0.85" />
        <path d="M14 68 H34 L30 76 H18 Z" fill="#C99A3B" />
        <line x1="24" y1="76" x2="24" y2="88" stroke="#E6C46E" strokeWidth="1.2" />
        <circle cx="24" cy="90" r="2" fill="#E6C46E" />
      </g>
    </svg>
  </div>
);

const PalaceBackdrop: React.FC = () => (
  <>
    <svg width="0" height="0" className="mx-abs" aria-hidden="true">
      <defs>
        <radialGradient id="mx-lantern-glow">
          <stop offset="0" stopColor="#FFD98A" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFD98A" stopOpacity="0" />
        </radialGradient>
        <pattern id="mx-girih" width="56" height="56" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#E6C46E" strokeWidth="0.6">
            <rect x="14" y="14" width="28" height="28" />
            <rect x="14" y="14" width="28" height="28" transform="rotate(45 28 28)" />
            <circle cx="0" cy="0" r="6" />
            <circle cx="56" cy="56" r="6" />
            <circle cx="56" cy="0" r="6" />
            <circle cx="0" cy="56" r="6" />
          </g>
        </pattern>
      </defs>
    </svg>
    <div className="mx-abs inset-0" style={{ background: 'radial-gradient(120% 70% at 50% 0%, #0C4A3B 0%, #06332A 45%, #03201A 100%)' }} />
    <svg className="mx-svg-full" style={{ opacity: 0.07 }} aria-hidden="true">
      <rect width="100%" height="100%" fill="url(#mx-girih)" />
    </svg>
    <Rosette className="mx-abs mx-spin-slow" style={{ top: '-220px', left: '50%', width: '130%', marginLeft: '-65%', opacity: 0.16, animationDuration: '140s' }} />
    <Rosette className="mx-abs mx-spin-slow" style={{ top: '48%', left: '-40%', width: '95%', opacity: 0.1, animationDuration: '180s', animationDirection: 'reverse' }} />
    <Rosette className="mx-abs mx-spin-slow" style={{ bottom: '-12%', right: '-36%', width: '90%', opacity: 0.12, animationDuration: '160s' }} />
    <Lantern left="6%" drop={30} scale={0.9} delay="0s" />
    <Lantern left="20%" drop={90} scale={0.7} delay="-1.6s" />
    <Lantern left="74%" drop={70} scale={0.75} delay="-2.4s" />
    <Lantern left="86%" drop={20} scale={0.95} delay="-0.8s" />
  </>
);

export const Template27_EmeraldPalace: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, language, musicPlayer, headingFont } = props;
  const L = motionLabels(language);
  const accent = props.primaryColor;

  return (
    <MotionShell className="mx-t27" bg={props.bgColor} textClass="text-white" musicPlayer={musicPlayer} backdrop={<PalaceBackdrop />}>
      <div
        className="taklifim-tpl-hero-card-spacious taklifim-tpl-hero-card mx-palace-arch text-center space-y-6"
        style={{ paddingTop: 'clamp(3rem, 12cqw, 4.5rem)' }}
      >
        <svg viewBox="0 0 120 24" className="w-28 mx-auto" aria-hidden="true">
          <g fill="none" stroke="#E6C46E" strokeWidth="1.2">
            <path d="M0 12 H44" />
            <path d="M76 12 H120" />
            <rect x="52" y="4" width="16" height="16" transform="rotate(45 60 12)" />
            <rect x="55" y="7" width="10" height="10" transform="rotate(45 60 12)" fill="#E6C46E" fillOpacity="0.35" />
          </g>
        </svg>

        <div className="taklifim-tpl-eyebrow uppercase font-semibold text-[#F2DB9C]" style={{ fontFamily: 'var(--font-ui)' }}>
          {invitation.eventType || L.wedding}
        </div>

        <div className="mx-palace-title mx-grad-title">
          <TemplateFitTitle
            text={invitation.hostNames}
            className="font-bold tracking-[0.02em]"
            style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
          />
        </div>

        <div className="w-[70%] max-w-[15rem] mx-auto">
          <SharedCoverPhoto
            src={invitation.coverImage}
            alt={invitation.hostNames}
            className="mx-palace-photo relative overflow-hidden aspect-[3/4] w-full shadow-[0_0_40px_rgba(230,196,110,0.25)]"
            partner1Name={invitation.partner1Name}
            partner2Name={invitation.partner2Name}
            hostNames={invitation.hostNames}
            primaryColor="#E6C46E"
            isDarkTheme
          />
        </div>

        {invitation.invitationQuote && (
          <p className="italic text-sm text-[#F4E8C8]/90 max-w-md mx-auto leading-relaxed">{invitation.invitationQuote}</p>
        )}

        <div className="taklifim-tpl-date-pill inline-flex items-center gap-2 rounded-full border border-[#E6C46E]/70 bg-[#E6C46E]/10 text-[#F7E3A3] tracking-wide">
          ✦ {mxDateLine(invitation.eventDate, invitation.startTime)} ✦
        </div>
      </div>

      <MotionSections
        p={props}
        accent={accent}
        dark
        messageClass="rounded-3xl bg-[#04241D]/85 border border-[#E6C46E]/35"
        messageTextClass="text-[#F4E8C8]/95"
      />
    </MotionShell>
  );
};
