import React from 'react';
import { InvitationData, Language, GuestRSVP } from '../types';
import { mockTemplates } from '../data/mockTemplates';
import { Template3DScene } from './three-d/Template3D';
import { TemplateRenderProps } from './types';
import { isDarkTemplateSlug } from './darkTemplates';
import { resolveTemplate } from '../utils/templateResolver';
import { reportTemplateResolutionError } from '../utils/templateAlert';
import { TemplateResolutionError } from '../components/TemplateResolutionError';
import { resolveCormorantFont, isItalicFontPreference } from '../utils/typography';
import { getLocalizedInvitation } from '../utils/localization';

// Individual template designs
import { Template01_AureliaRoyal } from './designs/Template01_AureliaRoyal';
import { Template02_WhiteSerenade } from './designs/Template02_WhiteSerenade';
import { Template03_VelvetSharqona } from './designs/Template03_VelvetSharqona';
import { Template04_GoldenSymphony } from './designs/Template04_GoldenSymphony';
import { Template05_EmeraldGrace } from './designs/Template05_EmeraldGrace';
import { Template06_PastelRomance } from './designs/Template06_PastelRomance';
import { Template07_BlushElegance } from './designs/Template07_BlushElegance';
import { Template08_FloralHarmony } from './designs/Template08_FloralHarmony';
import { Template09_CrystalPure } from './designs/Template09_CrystalPure';
import { Template10_MidnightSapphire } from './designs/Template10_MidnightSapphire';
import { Template11_PearlMinimal } from './designs/Template11_PearlMinimal';
import { Template12_VintageCharm } from './designs/Template12_VintageCharm';
import { Template13_RoseGoldLuxe } from './designs/Template13_RoseGoldLuxe';
import { Template14_BotanicalGarden } from './designs/Template14_BotanicalGarden';
import { Template15_CelestialDream } from './designs/Template15_CelestialDream';
import { Template16_SunlitTerracotta } from './designs/Template16_SunlitTerracotta';
import { Template17_IvoryBlossom } from './designs/Template17_IvoryBlossom';
import { Template18_RoyalRuby } from './designs/Template18_RoyalRuby';
import { Template19_ModernNoir } from './designs/Template19_ModernNoir';
import { Template20_SweetButterfly } from './designs/Template20_SweetButterfly';
import { Template21_AuroraVeil } from './designs/Template21_AuroraVeil';
import { Template22_LiquidPearl } from './designs/Template22_LiquidPearl';
import { Template23_GoldenHourSilk } from './designs/Template23_GoldenHourSilk';
import { Template24_NeonLove } from './designs/Template24_NeonLove';
import { Template25_SakuraBreeze } from './designs/Template25_SakuraBreeze';
import { Template26_LunarEclipse } from './designs/Template26_LunarEclipse';
import { Template27_EmeraldPalace } from './designs/Template27_EmeraldPalace';
import { Template28_RoseLiquidGlass } from './designs/Template28_RoseLiquidGlass';
import { Template29_OceanWhisper } from './designs/Template29_OceanWhisper';
import { Template30_VelvetCinema } from './designs/Template30_VelvetCinema';
import { Template31_LavenderMist } from './designs/Template31_LavenderMist';
import { Template32_CrystalPrism } from './designs/Template32_CrystalPrism';
import { Template33_FireflyGarden } from './designs/Template33_FireflyGarden';
import { Template34_MarbleAtelier } from './designs/Template34_MarbleAtelier';
import { Template35_Candlelight } from './designs/Template35_Candlelight';

export interface TemplateRendererProps {
  invitation: InvitationData;
  language?: Language;
  isPreview?: boolean;
  onRSVPSubmit?: (rsvp: Partial<GuestRSVP>) => Promise<boolean>;
  onWishSubmit?: (wish: { name: string; message: string }) => Promise<boolean>;
  wishesList?: Array<{ id: string; name: string; message: string; date: string }>;
  interactiveMap?: React.ReactNode;
  musicPlayer?: React.ReactNode;
}

const TEMPLATE_COMPONENTS: Record<string, React.FC<TemplateRenderProps>> = {
  'template-1': Template01_AureliaRoyal,
  'template-2': Template02_WhiteSerenade,
  'template-3': Template03_VelvetSharqona,
  'template-4': Template04_GoldenSymphony,
  'template-5': Template05_EmeraldGrace,
  'template-6': Template06_PastelRomance,
  'template-7': Template07_BlushElegance,
  'template-8': Template08_FloralHarmony,
  'template-9': Template09_CrystalPure,
  'template-10': Template10_MidnightSapphire,
  'template-11': Template11_PearlMinimal,
  'template-12': Template12_VintageCharm,
  'template-13': Template13_RoseGoldLuxe,
  'template-14': Template14_BotanicalGarden,
  'template-15': Template15_CelestialDream,
  'template-16': Template16_SunlitTerracotta,
  'template-17': Template17_IvoryBlossom,
  'template-18': Template18_RoyalRuby,
  'template-19': Template19_ModernNoir,
  'template-20': Template20_SweetButterfly,
  'template-21': Template21_AuroraVeil,
  'template-22': Template22_LiquidPearl,
  'template-23': Template23_GoldenHourSilk,
  'template-24': Template24_NeonLove,
  'template-25': Template25_SakuraBreeze,
  'template-26': Template26_LunarEclipse,
  'template-27': Template27_EmeraldPalace,
  'template-28': Template28_RoseLiquidGlass,
  'template-29': Template29_OceanWhisper,
  'template-30': Template30_VelvetCinema,
  'template-31': Template31_LavenderMist,
  'template-32': Template32_CrystalPrism,
  'template-33': Template33_FireflyGarden,
  'template-34': Template34_MarbleAtelier,
  'template-35': Template35_Candlelight,
};

export const TemplateRenderer: React.FC<TemplateRendererProps> = ({
  invitation,
  language = 'uz',
  isPreview = false,
  onRSVPSubmit,
  onWishSubmit,
  wishesList,
  interactiveMap,
  musicPlayer,
}) => {
  // 1. Resolve canonical template via shared resolver (strict — no silent fallback)
  const resolved = resolveTemplate(invitation, mockTemplates);
  const Component = resolved ? TEMPLATE_COMPONENTS[resolved.templateSlug] : undefined;
  const isUnresolved = !resolved || !Component;

  React.useEffect(() => {
    if (isUnresolved) {
      reportTemplateResolutionError({
        source: 'TemplateRenderer',
        templateId: invitation.templateId,
        templateSlug: invitation.templateSlug,
        invitationId: invitation.id,
        invitationSlug: invitation.slug,
      });
    }
  }, [
    isUnresolved,
    invitation.templateId,
    invitation.templateSlug,
    invitation.id,
    invitation.slug,
  ]);

  if (!resolved || !Component) {
    return (
      <TemplateResolutionError
        language={language}
        templateSlug={invitation.templateSlug}
        templateId={invitation.templateId}
        compact={isPreview}
      />
    );
  }

  const templateDef = resolved.template;

  // 3. Colors and Typography
  const isDarkTheme = isDarkTemplateSlug(templateDef.slug);

  const primaryColor = invitation.customColors?.primary || templateDef.colorStyle.primary;
  const secondaryColor = invitation.customColors?.secondary || templateDef.colorStyle.secondary;
  const accentColor = invitation.customColors?.accent || templateDef.colorStyle.accent;
  const bgColor = invitation.customColors?.background || templateDef.colorStyle.background;
  const textColor = invitation.customColors?.text || templateDef.colorStyle.text;
  const rawHeadingPref = invitation.customFonts?.heading || templateDef.typography.headingFont;
  const headingFont = resolveCormorantFont(rawHeadingPref);
  const preferItalicHeading = isItalicFontPreference(rawHeadingPref);

  const localizedInvitation = getLocalizedInvitation(invitation, language);

  return (
    <div className="taklifim-template-root" style={{ fontStyle: undefined }}>
      <Template3DScene
        templateSlug={templateDef.slug}
        hostNames={localizedInvitation.hostNames}
        eventDate={localizedInvitation.eventDate}
        headingFont={headingFont}
        background={bgColor}
        isPreview={isPreview}
      >
      <Component
        invitation={localizedInvitation}
        template={templateDef}
        language={language}
        isDarkTheme={isDarkTheme}
        isPreview={isPreview}
        primaryColor={primaryColor}
        secondaryColor={secondaryColor}
        accentColor={accentColor}
        bgColor={bgColor}
        textColor={textColor}
        headingFont={headingFont}
        onRSVPSubmit={onRSVPSubmit}
        onWishSubmit={onWishSubmit}
        wishesList={wishesList}
        interactiveMap={interactiveMap}
        musicPlayer={musicPlayer}
      />
      </Template3DScene>
      {preferItalicHeading && (
        <style>{`.taklifim-tpl-fit-title { font-style: italic; }`}</style>
      )}
    </div>
  );
};
