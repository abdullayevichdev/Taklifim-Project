import React from 'react';
import { TemplateRenderProps } from '../types';
import { SharedCountdown } from '../components/SharedCountdown';
import { SharedPoem } from '../components/SharedPoem';
import { SharedLocation } from '../components/SharedLocation';
import { SharedSchedule } from '../components/SharedSchedule';
import { SharedGallery } from '../components/SharedGallery';
import { SharedCoverPhoto } from '../components/SharedCoverPhoto';
import { SharedRSVP } from '../components/SharedRSVP';
import { SharedWishes } from '../components/SharedWishes';
import { TemplateFitTitle } from '../components/TemplateFitTitle';
import { Crown, Sparkles } from 'lucide-react';

export const Template05_EmeraldGrace: React.FC<TemplateRenderProps> = (props) => {
  const { invitation, template, language, onRSVPSubmit, onWishSubmit, wishesList, interactiveMap, musicPlayer, headingFont } = props;
  const primary = template.colorStyle.primary; // #1A4331
  const bg = template.colorStyle.background; // #F6FAF7

  return (
    <div className="taklifim-tpl-root w-full min-h-screen text-[#1A4331] relative overflow-hidden" style={{ backgroundColor: bg }}>
      {musicPlayer && <div className="fixed top-4 right-4 z-50">{musicPlayer}</div>}

      <div className="taklifim-tpl-wrap relative z-10 space-y-12">
        {/* HERO: Noble Emerald Laurel Crest Card */}
        <div className="taklifim-tpl-hero-card relative rounded-[36px] text-center space-y-6 bg-[#1A4331] text-[#F6FAF7] shadow-2xl border-2 border-emerald-400/30">
          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-emerald-900/60 border border-emerald-400/40 flex items-center justify-center text-amber-300">
              <Crown className="w-6 h-6" />
            </div>
            <span className="taklifim-tpl-eyebrow uppercase font-bold text-emerald-200">
              {invitation.eventType || 'EMERALD GRACE'}
            </span>
          </div>

          <div className="space-y-2">
            <TemplateFitTitle
              text={invitation.hostNames}
              className="font-black tracking-tight text-white"
              style={{ fontFamily: headingFont || 'Cormorant Garamond' }}
            />
            <div className="flex items-center justify-center gap-2 text-amber-300">
              <span>🌿</span>
              <div className="w-20 h-px bg-emerald-400/40" />
              <span>🌿</span>
            </div>
          </div>

          <SharedCoverPhoto
            src={invitation.coverImage}
            alt={invitation.hostNames}
            className="relative rounded-2xl overflow-hidden shadow-lg border-2 border-emerald-400/30 aspect-[4/3] max-w-sm mx-auto"
            partner1Name={invitation.partner1Name}
            partner2Name={invitation.partner2Name}
            hostNames={invitation.hostNames}
            primaryColor="#1A4331"
          />

          {invitation.invitationQuote && (
            <p className="font-serif italic text-xs sm:text-sm text-emerald-100 max-w-md mx-auto leading-relaxed">
              {invitation.invitationQuote}
            </p>
          )}

          <div className="taklifim-tpl-date-pill inline-flex items-center gap-2 rounded-full bg-emerald-950/80 border border-emerald-400/40 text-amber-300 font-bold shadow-xs">
            <span>{invitation.eventDate}</span>
            <span>•</span>
            <span>{invitation.startTime}</span>
          </div>
        </div>

        <SharedCountdown eventDate={invitation.eventDate} startTime={invitation.startTime} language={language} primaryColor="#1A4331" />

        <SharedPoem
          templateSlug={props.template.slug}
          language={props.language}
          primaryColor={props.template.colorStyle.primary}
          headingFont={props.headingFont}
        />
        {invitation.invitationMessage && (
          <div className="taklifim-tpl-card rounded-3xl text-center space-y-3 bg-white/95 border border-emerald-100 shadow-xs">
            <p className="text-xs sm:text-sm leading-relaxed text-[#1A4331] font-medium max-w-md mx-auto break-words">"{invitation.invitationMessage}"</p>
          </div>
        )}
        {invitation.schedule && invitation.schedule.length > 0 && <SharedSchedule schedule={invitation.schedule} language={language} primaryColor="#1A4331" />}
        <SharedGallery images={invitation.galleryImages || []} title={invitation.galleryTitle} language={language} primaryColor="#1A4331" />
        <SharedLocation venueName={invitation.venueName} venueAddress={invitation.venueAddress} venueLocationType={invitation.venueLocationType} celebrationAudience={invitation.celebrationAudience} eventDate={invitation.eventDate} startTime={invitation.startTime} endTime={invitation.endTime} hostNames={invitation.hostNames} eventType={invitation.eventType} mapUrl={invitation.mapUrl} language={language} primaryColor="#1A4331" interactiveMap={interactiveMap} />
        {invitation.rsvpEnabled && <SharedRSVP language={language} primaryColor="#1A4331" deadline={invitation.rsvpDeadline} askMealPreference={invitation.askMealPreference} onRSVPSubmit={onRSVPSubmit} />}
        <SharedWishes wishes={wishesList} language={language} primaryColor="#1A4331" onWishSubmit={onWishSubmit} />
      </div>
    </div>
  );
};
