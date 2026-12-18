import React, { useMemo } from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { MotionSections, MotionShell, motionLabels, mxRand } from '../motion/MotionKit';

const MarbleBackdrop: React.FC = () => {
  const flakes = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const r = (k: number) => mxRand(i * 29 + k + 34);
        return { left: `${r(1) * 95}%`, top: `${2 + (i / 14) * 94}%`, delay: `${-r(2) * 5}s`, dur: `${4 + r(3) * 3}s`, s: 4 + Math.round(r(4) * 5) };
      }),
    []
  );
  return (
    <>
      <div className="mx-abs inset-0" style={{ background: 'linear-gradient(160deg, #FAF9F6 0%, #F1EEE8 50%, #F7F5F1 100%)' }} />
      <svg className="mx-marble" viewBox="0 0 400 1000" preserveAspectRatio="none" width="120%" height="120%" aria-hidden="true">
        <g fill="none" strokeLinecap="round">
          <path d="M-20 80 C 80 120, 120 60, 220 140 S 360 160, 430 240" stroke="#B9B2A6" strokeWidth="1.4" opacity="0.55" />
          <path d="M-20 90 C 70 130, 130 80, 230 150" stroke="#D8D2C8" strokeWidth="4" opacity="0.4" />
          <path d="M60 -10 C 90 120, 40 220, 140 330 S 200 520, 120 640" stroke="#C8C1B5" strokeWidth="1" opacity="0.5" />
          <path d="M430 380 C 330 420, 300 360, 200 470 S 40 520, -20 620" stroke="#B5AC9F" strokeWidth="1.3" opacity="0.5" />
          <path d="M430 395 C 340 430, 300 390, 210 480" stroke="#DDD7CC" strokeWidth="5" opacity="0.35" />
          <path d="M300 600 C 260 700, 340 760, 260 880 S 180 960, 220 1020" stroke="#C3BBAE" strokeWidth="1.1" opacity="0.5" />
          <path d="M-20 820 C 80 780, 160 860, 260 800 S 380 760, 430 820" stroke="#B9B2A6" strokeWidth="1.2" opacity="0.45" />
          <path d="M240 140 C 260 200, 230 240, 250 300" stroke="#D4AF6A" strokeWidth="1" opacity="0.6" />
          <path d="M200 470 C 190 520, 220 560, 200 600" stroke="#D4AF6A" strokeWidth="0.9" opacity="0.55" />
        </g>
      </svg>
      {flakes.map((f, i) => (
        <span key={i} className="mx-flake" style={{ left: f.left, top: f.top, width: f.s, height: f.s, animationDelay: f.delay, animationDuration: f.dur }} />
      ))}
    </>
  );
};

const Marquee: React.FC<{ text: string; reverse?: boolean; dark?: boolean }> = ({ text, reverse, dark }) => {
  const chunk = (
    <span className="inline-flex items-center">
      {[0, 1, 2, 3].map((k) => (
        <span key={k} className="inline-flex items-center gap-4 px-4">
          <span>{text}</span>
          <span className="text-[#B8892E]">✦</span>
        </span>
      ))}
    </span>
  );
  return (
    <div
      className={`mx-marquee py-2 text-[11px] uppercase tracking-[0.3em] font-semibold ${dark ? 'bg-[#141414] text-[#F4F1EA]' : 'bg-transparent text-[#141414] border-y border-[#141414]'}`}
      style={{ fontFamily: 'var(--font-ui)' }}
      aria-hidden="true"
    >
      <div className={`mx-marquee-track ${reverse ? 'is-rev' : ''}`}>
        {chunk}
        {chunk}
      </div>
    </div>
  );
};

export const Template34_MarbleAtelier: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, language, musicPlayer, headingFont } = props;
  const L = motionLabels(language);
  const accent = props.primaryColor;

  return (
    <MotionShell className="mx-t34" bg={props.bgColor} textClass="text-[#141414]" musicPlayer={musicPlayer} backdrop={<MarbleBackdrop />}>
      <div className="mx-atelier-card">
        <Marquee text={`${L.saveTheDate} · ${invitation.hostNames}`} dark />
        <div className="taklifim-tpl-hero-card-spacious text-center space-y-6">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.28em] font-semibold text-[#141414]/70" style={{ fontFamily: 'var(--font-ui)' }}>
            <span>{invitation.eventType || L.wedding}</span>
            <span className="text-[#B8892E]">N° 01</span>
          </div>

          <div className="mx-atelier-title">
            <TemplateFitTitle
              text={invitation.hostNames}
              className="font-bold uppercase text-[#141414]"
              style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
              maxFontSize={54}
            />
          </div>

          <div className="mx-atelier-photo-wrap w-[76%] max-w-[17rem] mx-auto">
            <SharedCoverPhoto
              src={invitation.coverImage}
              alt={invitation.hostNames}
              className="relative overflow-hidden aspect-[3/4] w-full grayscale-[15%] border border-[#141414]"
              partner1Name={invitation.partner1Name}
              partner2Name={invitation.partner2Name}
              hostNames={invitation.hostNames}
              primaryColor="#B8892E"
            />
          </div>

          {invitation.invitationQuote && (
            <p className="italic text-[15px] text-[#2B2B2B] max-w-md mx-auto leading-relaxed pt-3">{invitation.invitationQuote}</p>
          )}

          <div className="grid grid-cols-2 border border-[#141414] text-left">
            <div className="p-3 border-r border-[#141414]">
              <div className="text-[9px] uppercase tracking-[0.28em] text-[#B8892E] font-semibold" style={{ fontFamily: 'var(--font-ui)' }}>
                {L.saveTheDate}
              </div>
              <div className="text-base font-bold mt-1 break-words">{invitation.eventDate}</div>
            </div>
            <div className="p-3 flex flex-col justify-center items-end">
              <div className="text-2xl font-bold" style={{ fontFamily: headingFont || 'Cormorant Garamond' }}>
                {invitation.startTime}
              </div>
            </div>
          </div>
        </div>
        <Marquee text={L.together} reverse />
      </div>

      <MotionSections
        p={props}
        accent={accent}
        dark={false}
        messageClass="mx-atelier-card"
        messageTextClass="text-[#1F1F1F]"
      />
    </MotionShell>
  );
};
