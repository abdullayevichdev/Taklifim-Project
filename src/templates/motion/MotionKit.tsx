import React from 'react';
import './motion.css';
import { Language } from '../../types';
import { TemplateRenderProps } from '../types';
import { SharedCountdown } from '../components/SharedCountdown';
import { SharedPoem } from '../components/SharedPoem';
import { SharedLocation } from '../components/SharedLocation';
import { SharedSchedule } from '../components/SharedSchedule';
import { SharedGallery } from '../components/SharedGallery';
import { SharedRSVP } from '../components/SharedRSVP';
import { SharedWishes } from '../components/SharedWishes';

/** Deterministic pseudo-random (stable positions between renders / SSR-safe). */
export const mxRand = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

/** Builds a star field as a single element's box-shadow list (one DOM node for many stars). */
export function mxStarShadows(count: number, seed: number, color = 'rgba(255,255,255,0.9)'): string {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = (mxRand(seed + i * 3) * 100).toFixed(2);
    const y = (mxRand(seed + i * 3 + 1) * 100).toFixed(2);
    const big = mxRand(seed + i * 3 + 2) > 0.85;
    out.push(`${x}cqw ${y}cqh 0 ${big ? '1px' : '0'} ${color}`);
  }
  return out.join(',');
}

/** One period of a smooth, seamlessly repeating wave (two periods → loop by translateX(-50%)). */
export const MX_WAVE_PATH =
  'M0 60 C 480 0, 960 120, 1440 60 C 1920 0, 2400 120, 2880 60 V 160 H 0 Z';
export const MX_WAVE_LINE = 'M0 60 C 480 0, 960 120, 1440 60 C 1920 0, 2400 120, 2880 60';

export interface MotionLabels {
  wedding: string;
  saveTheDate: string;
  together: string;
  invite: string;
}

const LABELS: Record<Language, MotionLabels> = {
  uz: { wedding: 'Nikoh to‘yi', saveTheDate: 'Sanani belgilang', together: 'Bir umrga birga', invite: 'Sizni taklif qilamiz' },
  ru: { wedding: 'Свадьба', saveTheDate: 'Сохраните дату', together: 'Вместе навсегда', invite: 'Приглашаем вас' },
  en: { wedding: 'Wedding', saveTheDate: 'Save the date', together: 'Together forever', invite: 'You are invited' },
};

export const motionLabels = (language: Language): MotionLabels => LABELS[language] || LABELS.uz;

/** "Asror & Madina" → "A&M" (falls back to the first letter or a heart). */
export function mxInitials(hostNames?: string, p1?: string, p2?: string): string {
  const a = (p1 || '').trim().charAt(0);
  const b = (p2 || '').trim().charAt(0);
  if (a && b) return `${a.toLocaleUpperCase()}&${b.toLocaleUpperCase()}`;
  const parts = String(hostNames || '')
    .split(/\s*(?:&|\+|\bva\b|\bи\b|\band\b)\s*/i)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) return `${parts[0].charAt(0).toLocaleUpperCase()}&${parts[1].charAt(0).toLocaleUpperCase()}`;
  return (parts[0]?.charAt(0) || '♥').toLocaleUpperCase();
}

/** Date + time as one line, skipping whatever is empty. */
export function mxDateLine(eventDate?: string, startTime?: string, sep = '•'): string {
  return [eventDate, startTime].filter((v) => v && String(v).trim()).join(` ${sep} `);
}

interface MotionShellProps {
  className: string;
  bg: string;
  textClass: string;
  musicPlayer?: React.ReactNode;
  backdrop: React.ReactNode;
  children: React.ReactNode;
}

/** Root + animated backdrop + content column shared by the Motion Collection. */
export const MotionShell: React.FC<MotionShellProps> = ({ className, bg, textClass, musicPlayer, backdrop, children }) => (
  <div
    className={`taklifim-tpl-root mx-scope ${className} w-full min-h-screen relative overflow-hidden ${textClass}`}
    style={{ backgroundColor: bg }}
  >
    {musicPlayer && <div className="fixed top-4 right-4 z-50">{musicPlayer}</div>}
    <div className="mx-bd" aria-hidden="true" style={{ containerType: 'size' } as React.CSSProperties}>
      {backdrop}
    </div>
    <div className="taklifim-tpl-wrap relative z-10 space-y-12">{children}</div>
  </div>
);

interface MotionSectionsProps {
  p: TemplateRenderProps;
  accent: string;
  dark: boolean;
  /** Classes for the invitation-message card (frame, background). */
  messageClass: string;
  /** Classes for the message text. */
  messageTextClass: string;
  messageStyle?: React.CSSProperties;
}

/** Countdown, poem, message, schedule, gallery, location, RSVP and wishes — same order as every template. */
export const MotionSections: React.FC<MotionSectionsProps> = ({
  p,
  accent,
  dark,
  messageClass,
  messageTextClass,
  messageStyle,
}) => {
  const { invitation, language, onRSVPSubmit, onWishSubmit, wishesList, interactiveMap } = p;
  return (
    <>
      <SharedCountdown
        eventDate={invitation.eventDate}
        startTime={invitation.startTime}
        language={language}
        primaryColor={accent}
        isDarkTheme={dark}
      />
      <SharedPoem
        templateSlug={p.template.slug}
        language={language}
        primaryColor={accent}
        headingFont={p.headingFont}
        isDarkTheme={dark}
      />
      {invitation.invitationMessage && (
        <div className={`taklifim-tpl-card text-center space-y-3 ${messageClass}`} style={messageStyle}>
          <p className={`text-xs sm:text-sm leading-relaxed font-medium max-w-md mx-auto break-words ${messageTextClass}`}>
            “{invitation.invitationMessage}”
          </p>
        </div>
      )}
      {invitation.schedule && invitation.schedule.length > 0 && (
        <SharedSchedule schedule={invitation.schedule} language={language} primaryColor={accent} isDarkTheme={dark} />
      )}
      <SharedGallery
        images={invitation.galleryImages || []}
        title={invitation.galleryTitle}
        language={language}
        primaryColor={accent}
        isDarkTheme={dark}
      />
      <SharedLocation
        venueName={invitation.venueName}
        venueAddress={invitation.venueAddress}
        venueLocationType={invitation.venueLocationType}
        celebrationAudience={invitation.celebrationAudience}
        eventDate={invitation.eventDate}
        startTime={invitation.startTime}
        endTime={invitation.endTime}
        hostNames={invitation.hostNames}
        eventType={invitation.eventType}
        mapUrl={invitation.mapUrl}
        language={language}
        primaryColor={accent}
        isDarkTheme={dark}
        interactiveMap={interactiveMap}
      />
      {invitation.rsvpEnabled && (
        <SharedRSVP
          language={language}
          primaryColor={accent}
          isDarkTheme={dark}
          deadline={invitation.rsvpDeadline}
          askMealPreference={invitation.askMealPreference}
          onRSVPSubmit={onRSVPSubmit}
        />
      )}
      <SharedWishes wishes={wishesList} language={language} primaryColor={accent} isDarkTheme={dark} onWishSubmit={onWishSubmit} />
    </>
  );
};
