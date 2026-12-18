import React, { useMemo } from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { MotionSections, MotionShell, MX_WAVE_PATH, motionLabels, mxDateLine, mxRand } from '../motion/MotionKit';

const Wave: React.FC<{ top?: string; bottom?: string; height: number; fill: string; opacity: number; speed: string; reverse?: boolean; flip?: boolean }> = ({
  top,
  bottom,
  height,
  fill,
  opacity,
  speed,
  reverse,
  flip,
}) => (
  <div className="mx-wave-strip" style={{ top, bottom, height, transform: flip ? 'scaleY(-1)' : undefined }}>
    <svg viewBox="0 0 2880 160" preserveAspectRatio="none" className={reverse ? 'mx-loop-x-rev' : 'mx-loop-x'} style={{ animationDuration: speed }}>
      <path d={MX_WAVE_PATH} fill={fill} opacity={opacity} />
    </svg>
  </div>
);

const OceanBackdrop: React.FC = () => {
  const bubbles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const r = (k: number) => mxRand(i * 17 + k + 29);
        return {
          left: `${4 + r(1) * 90}%`,
          top: `${10 + (i / 14) * 85}%`,
          size: `${6 + Math.round(r(2) * 12)}px`,
          dur: `${7 + r(3) * 6}s`,
          delay: `${-r(4) * 9}s`,
          sway: `${Math.round(r(5) * 30 - 15)}px`,
        };
      }),
    []
  );
  return (
    <>
      <div className="mx-abs inset-0" style={{ background: 'linear-gradient(180deg, #DDF2F5 0%, #EEF8F8 35%, #F4F7F1 70%, #E4F3F5 100%)' }} />
      <div className="mx-caustic" style={{ top: '60px', left: '-10%' }} />
      <div className="mx-caustic" style={{ top: '38%', left: '40%', animationDelay: '-6s', animationDuration: '22s' }} />
      <div className="mx-caustic" style={{ top: '72%', left: '-20%', animationDelay: '-11s' }} />
      <Wave top="0px" height={110} fill="#7FC7D3" opacity={0.35} speed="20s" flip />
      <Wave top="0px" height={90} fill="#3E9FB3" opacity={0.22} speed="27s" reverse flip />
      <Wave bottom="0px" height={150} fill="#7FC7D3" opacity={0.35} speed="18s" />
      <Wave bottom="0px" height={120} fill="#2E8BA0" opacity={0.25} speed="25s" reverse />
      <Wave bottom="0px" height={80} fill="#1F6F82" opacity={0.2} speed="31s" />
      {bubbles.map((b, i) => (
        <span
          key={i}
          className="mx-bubble mx-rise"
          style={
            {
              left: b.left,
              top: b.top,
              '--mx-s': b.size,
              '--mx-dur': b.dur,
              '--mx-delay': b.delay,
              '--mx-sway': b.sway,
              '--mx-d': '360px',
              '--mx-o': 0.85,
            } as React.CSSProperties
          }
        />
      ))}
    </>
  );
};

export const Template29_OceanWhisper: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, language, musicPlayer, headingFont } = props;
  const L = motionLabels(language);
  const accent = props.primaryColor;

  return (
    <MotionShell className="mx-t29" bg={props.bgColor} textClass="text-[#123C47]" musicPlayer={musicPlayer} backdrop={<OceanBackdrop />}>
      <div>
        <svg viewBox="0 0 400 34" preserveAspectRatio="none" className="block w-full h-[34px]" aria-hidden="true">
          <path d="M0 34 V 18 C 50 0, 100 0, 150 16 C 200 32, 250 32, 300 16 C 340 4, 375 4, 400 14 V 34 Z" fill="rgba(255,255,255,0.82)" />
        </svg>
        <div className="taklifim-tpl-hero-card-spacious mx-ocean-card text-center space-y-6" style={{ paddingTop: '0.75rem' }}>
          <div className="taklifim-tpl-eyebrow uppercase font-semibold text-[#2E8BA0]" style={{ fontFamily: 'var(--font-ui)' }}>
            {invitation.eventType || L.wedding}
          </div>

          <div className="relative w-[66%] max-w-[14rem] mx-auto aspect-square">
            <span className="mx-ripple" aria-hidden="true" />
            <span className="mx-ripple" style={{ animationDelay: '-1.5s' }} aria-hidden="true" />
            <span className="mx-ripple" style={{ animationDelay: '-3s' }} aria-hidden="true" />
            <SharedCoverPhoto
              src={invitation.coverImage}
              alt={invitation.hostNames}
              className="relative overflow-hidden aspect-square w-full rounded-full border-4 border-white shadow-[0_20px_44px_-18px_rgba(20,90,110,0.55)]"
              partner1Name={invitation.partner1Name}
              partner2Name={invitation.partner2Name}
              hostNames={invitation.hostNames}
              primaryColor="#2E8BA0"
            />
          </div>

          <div className="mx-ocean-title mx-grad-title">
            <TemplateFitTitle
              text={invitation.hostNames}
              className="font-semibold"
              style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
            />
          </div>

          {invitation.invitationQuote && (
            <p className="italic text-sm text-[#2A5561] max-w-md mx-auto leading-relaxed">{invitation.invitationQuote}</p>
          )}

          <div className="taklifim-tpl-date-pill inline-flex items-center gap-2 rounded-full bg-[#E3F4F6] border border-[#9FD3DB] text-[#0E4D5C]">
            <svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true">
              <path d="M1 6 C 4 1, 6 1, 9 5 C 12 9, 14 9, 17 4" fill="none" stroke="#2E8BA0" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            {mxDateLine(invitation.eventDate, invitation.startTime)}
          </div>
        </div>
      </div>

      <MotionSections
        p={props}
        accent={accent}
        dark={false}
        messageClass="rounded-[2rem] bg-white/80 border border-white shadow-[0_18px_40px_-24px_rgba(20,90,110,0.45)]"
        messageTextClass="text-[#1F4A55]"
      />
    </MotionShell>
  );
};
