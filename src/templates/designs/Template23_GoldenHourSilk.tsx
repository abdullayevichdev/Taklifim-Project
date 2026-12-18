import React from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { MotionSections, MotionShell, MX_WAVE_LINE, MX_WAVE_PATH, motionLabels, mxDateLine } from '../motion/MotionKit';

const SilkStrip: React.FC<{ top: string; height: number; from: string; to: string; speed: string; reverse?: boolean; flip?: boolean; id: string }> = ({
  top,
  height,
  from,
  to,
  speed,
  reverse,
  flip,
  id,
}) => (
  <div className="mx-wave-strip" style={{ top, height, transform: flip ? 'scaleY(-1)' : undefined }}>
    <svg
      viewBox="0 0 2880 160"
      preserveAspectRatio="none"
      className={reverse ? 'mx-loop-x-rev' : 'mx-loop-x'}
      style={{ animationDuration: speed }}
    >
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={from} />
          <stop offset="0.5" stopColor={to} />
          <stop offset="1" stopColor={from} />
        </linearGradient>
      </defs>
      <path d={MX_WAVE_PATH} fill={`url(#${id})`} opacity="0.45" />
      <path d={MX_WAVE_LINE} fill="none" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="2" />
    </svg>
  </div>
);

const SilkBackdrop: React.FC = () => (
  <>
    <div
      className="mx-abs inset-0"
      style={{ background: 'linear-gradient(180deg, #FFF1E2 0%, #FFF7EE 35%, #FDEFE4 70%, #FBE6D8 100%)' }}
    />
    <div className="mx-rays" />
    <div className="mx-sun" />
    <SilkStrip id="mx-silk-a" top="18%" height={120} from="#F6C98E" to="#F2A27E" speed="24s" />
    <SilkStrip id="mx-silk-b" top="21%" height={110} from="#FBE0B8" to="#E9B07A" speed="32s" reverse />
    <SilkStrip id="mx-silk-c" top="58%" height={130} from="#F3B992" to="#F8D9A6" speed="28s" flip />
    <SilkStrip id="mx-silk-d" top="88%" height={140} from="#E9B07A" to="#F6C98E" speed="22s" reverse />
  </>
);

export const Template23_GoldenHourSilk: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, language, musicPlayer, headingFont } = props;
  const L = motionLabels(language);
  const accent = props.primaryColor;

  return (
    <MotionShell className="mx-t23" bg={props.bgColor} textClass="text-[#3B2416]" musicPlayer={musicPlayer} backdrop={<SilkBackdrop />}>
      <div className="taklifim-tpl-hero-card-spacious taklifim-tpl-hero-card mx-glass-light mx-ring mx-silk-arch text-center space-y-6" style={{ paddingTop: "clamp(2.5rem, 9cqw, 3.75rem)" }}>
        <div className="flex justify-center" aria-hidden="true">
          <svg width="46" height="26" viewBox="0 0 46 26" className="mx-pulse">
            <circle cx="23" cy="26" r="11" fill="#F2B266" />
            {[0, 1, 2, 3, 4, 5, 6].map((k) => {
              const a = Math.PI + (k * Math.PI) / 6;
              return (
                <line
                  key={k}
                  x1={23 + Math.cos(a) * 15}
                  y1={26 + Math.sin(a) * 15}
                  x2={23 + Math.cos(a) * 21}
                  y2={26 + Math.sin(a) * 21}
                  stroke="#E3A15A"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
        </div>

        <div className="taklifim-tpl-eyebrow uppercase font-semibold text-[#B0703C]" style={{ fontFamily: 'var(--font-ui)' }}>
          {invitation.eventType || L.wedding}
        </div>

        <div className="mx-silk-title mx-grad-title">
          <TemplateFitTitle
            text={invitation.hostNames}
            className="font-semibold italic"
            style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
          />
        </div>

        <div className="w-[74%] max-w-[16rem] mx-auto">
          <SharedCoverPhoto
            src={invitation.coverImage}
            alt={invitation.hostNames}
            className="mx-silk-photo relative overflow-hidden aspect-[3/4] w-full shadow-[0_22px_50px_-18px_rgba(176,112,60,0.55)] border-[3px] border-white"
            partner1Name={invitation.partner1Name}
            partner2Name={invitation.partner2Name}
            hostNames={invitation.hostNames}
            primaryColor="#C9873F"
          />
        </div>

        {invitation.invitationQuote && (
          <p className="italic text-sm text-[#5A3A24] max-w-md mx-auto leading-relaxed">{invitation.invitationQuote}</p>
        )}

        <div className="flex items-center justify-center gap-3 text-[#8A4B25]">
          <span className="w-10 h-px bg-[#E0A86A]" aria-hidden="true" />
          <span className="font-semibold tracking-wide text-[15px]">{mxDateLine(invitation.eventDate, invitation.startTime, '·')}</span>
          <span className="w-10 h-px bg-[#E0A86A]" aria-hidden="true" />
        </div>
      </div>

      <MotionSections
        p={props}
        accent={accent}
        dark={false}
        messageClass="rounded-[2rem] mx-glass-light"
        messageTextClass="text-[#4A2E1C]"
      />
    </MotionShell>
  );
};
