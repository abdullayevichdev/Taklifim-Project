import React, { useMemo } from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { MotionSections, MotionShell, motionLabels, mxDateLine, mxInitials, mxRand } from '../motion/MotionKit';

const Blossom: React.FC<{ x: number; y: number; r: number; delay: number }> = ({ x, y, r, delay }) => (
  <g className="mx-blossom" style={{ animationDelay: `${delay}s, ${delay}s` }}>
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse
        key={a}
        cx={x}
        cy={y - r * 0.62}
        rx={r * 0.48}
        ry={r * 0.66}
        fill="#FBC4D3"
        stroke="#F29AB2"
        strokeWidth="0.6"
        transform={`rotate(${a} ${x} ${y})`}
      />
    ))}
    <circle cx={x} cy={y} r={r * 0.26} fill="#E9577D" />
  </g>
);

const Branch: React.FC<{ className: string; style?: React.CSSProperties }> = ({ className, style }) => (
  <svg viewBox="0 0 320 220" className={`mx-branch ${className}`} style={style} aria-hidden="true">
    <path className="mx-draw" pathLength={1} d="M320 18 C 250 30, 200 52, 150 86 C 110 112, 70 128, 18 132" fill="none" stroke="#6E4A3C" strokeWidth="5" strokeLinecap="round" />
    <path className="mx-draw" pathLength={1} d="M196 58 C 186 90, 176 116, 150 150" fill="none" stroke="#6E4A3C" strokeWidth="3" strokeLinecap="round" style={{ animationDelay: '0.6s' }} />
    <path className="mx-draw" pathLength={1} d="M110 110 C 100 90, 86 76, 64 66" fill="none" stroke="#6E4A3C" strokeWidth="2.5" strokeLinecap="round" style={{ animationDelay: '0.9s' }} />
    <Blossom x={36} y={128} r={15} delay={1.6} />
    <Blossom x={66} y={66} r={12} delay={1.9} />
    <Blossom x={150} y={150} r={14} delay={2.1} />
    <Blossom x={150} y={88} r={11} delay={2.3} />
    <Blossom x={232} y={40} r={13} delay={2.5} />
    <Blossom x={190} y={112} r={9} delay={2.7} />
    <Blossom x={282} y={26} r={10} delay={2.9} />
  </svg>
);

const SakuraBackdrop: React.FC = () => {
  const petals = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const r = (k: number) => mxRand(i * 11 + k + 25);
        return {
          left: `${r(1) * 96}%`,
          top: `${(i / 16) * 92 + r(2) * 4}%`,
          dur: `${8 + r(3) * 6}s`,
          delay: `${-r(4) * 10}s`,
          sway: `${Math.round(r(5) * 70 - 35)}px`,
          d: `${420 + Math.round(r(6) * 260)}px`,
          scale: 0.7 + r(7) * 0.6,
        };
      }),
    []
  );
  return (
    <>
      <div className="mx-abs inset-0" style={{ background: 'linear-gradient(180deg, #FFF4F3 0%, #FFFAF8 45%, #FDF1F2 100%)' }} />
      <div
        className="mx-abs"
        style={{ top: '6%', left: '50%', width: '120%', marginLeft: '-60%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,205,215,0.55), transparent 62%)' }}
      />
      <Branch className="mx-abs w-[78%] max-w-[26rem]" style={{ top: 0, right: '-6%' }} />
      <Branch className="mx-abs w-[64%] max-w-[22rem]" style={{ bottom: '1%', left: '-8%', transform: 'scale(-1, -1)' }} />
      {petals.map((p, i) => (
        <span
          key={i}
          className="mx-petal mx-fall"
          style={
            {
              left: p.left,
              top: p.top,
              '--mx-dur': p.dur,
              '--mx-delay': p.delay,
              '--mx-sway': p.sway,
              '--mx-d': p.d,
              scale: String(p.scale),
            } as React.CSSProperties
          }
        />
      ))}
    </>
  );
};

export const Template25_SakuraBreeze: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, language, musicPlayer, headingFont } = props;
  const L = motionLabels(language);
  const accent = props.primaryColor;
  const monogram = mxInitials(invitation.hostNames, invitation.partner1Name, invitation.partner2Name);

  return (
    <MotionShell className="mx-t25" bg={props.bgColor} textClass="text-[#3A2228]" musicPlayer={musicPlayer} backdrop={<SakuraBackdrop />}>
      <div className="taklifim-tpl-hero-card-spacious taklifim-tpl-hero-card mx-washi text-center space-y-6 relative">
        <div className="flex items-center justify-center gap-4">
          <span className="w-12 h-px bg-[#C8304A]/40" aria-hidden="true" />
          <div className="taklifim-tpl-eyebrow uppercase font-semibold text-[#C8304A]" style={{ fontFamily: 'var(--font-ui)' }}>
            {invitation.eventType || L.wedding}
          </div>
          <span className="w-12 h-px bg-[#C8304A]/40" aria-hidden="true" />
        </div>

        <TemplateFitTitle
          text={invitation.hostNames}
          className="font-semibold text-[#2B1A1F]"
          style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
        />

        <div className="relative w-[72%] max-w-[16rem] mx-auto">
          <SharedCoverPhoto
            src={invitation.coverImage}
            alt={invitation.hostNames}
            className="relative overflow-hidden aspect-[3/4] w-full rounded-[4px] border-[6px] border-white shadow-[0_18px_40px_-18px_rgba(160,60,90,0.45)]"
            partner1Name={invitation.partner1Name}
            partner2Name={invitation.partner2Name}
            hostNames={invitation.hostNames}
            primaryColor="#C8304A"
          />
          <div className="mx-hanko absolute -bottom-6 -right-5 bg-[#FFF8F7] text-[13px]" style={{ fontFamily: headingFont || 'Cormorant Garamond' }} aria-hidden="true">
            {monogram}
          </div>
        </div>

        {invitation.invitationQuote && (
          <p className="italic text-sm text-[#5B3A42] max-w-md mx-auto leading-relaxed pt-2">{invitation.invitationQuote}</p>
        )}

        <div className="inline-flex flex-col items-center gap-1 pt-1">
          <span className="text-[10px] uppercase tracking-[0.32em] text-[#C8304A]/80 font-semibold" style={{ fontFamily: 'var(--font-ui)' }}>
            {L.saveTheDate}
          </span>
          <span className="text-[15px] font-semibold tracking-wide text-[#3A2228]">{mxDateLine(invitation.eventDate, invitation.startTime, '·')}</span>
        </div>
      </div>

      <MotionSections p={props} accent={accent} dark={false} messageClass="mx-washi" messageTextClass="text-[#4A2E35]" />
    </MotionShell>
  );
};
