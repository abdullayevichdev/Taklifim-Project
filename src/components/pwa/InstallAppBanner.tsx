import React, { useEffect, useReducer, useState } from 'react';
import { Download, X } from 'lucide-react';
import { useLanguage } from '../../locales';
import { useRouter } from '../../context/RouterContext';
import { canPromptInstall, isIosSafari, isStandalone, promptInstall, subscribePwa } from '../../pwa/pwa';
import { IosInstallSheet } from './IosInstallSheet';
import { pwaTexts } from './pwaTexts';

const DISMISS_KEY = 'tashrifim:install-dismissed-at';
const DISMISS_FOR_MS = 14 * 24 * 60 * 60 * 1000;
const SHOW_AFTER_MS = 6000;

function dismissedRecently(): boolean {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return Boolean(at) && Date.now() - at < DISMISS_FOR_MS;
  } catch {
    return false;
  }
}

/** Routes where a banner would get in the way (guest invitations, admin, the editor). */
function isQuietRoute(path: string): boolean {
  const p = path.split('?')[0];
  return p.startsWith('/i/') || p === '/admin' || p.startsWith('/create') || p.startsWith('/login');
}

/**
 * Friendly "install the app" banner. Android/desktop Chromium use the browser's own install
 * dialog; iPhone Safari gets a short Add-to-Home-Screen guide. Hidden once installed, on quiet
 * routes and for two weeks after "Later".
 */
export const InstallAppBanner: React.FC = () => {
  const { language } = useLanguage();
  const { path } = useRouter();
  const l = pwaTexts(language);
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const [ready, setReady] = useState(false);
  const [hidden, setHidden] = useState(() => dismissedRecently());
  const [iosOpen, setIosOpen] = useState(false);

  useEffect(() => subscribePwa(rerender), []);
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), SHOW_AFTER_MS);
    return () => window.clearTimeout(t);
  }, []);

  const mode: 'prompt' | 'ios' | null = isStandalone()
    ? null
    : canPromptInstall()
      ? 'prompt'
      : isIosSafari()
        ? 'ios'
        : null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* private mode: hide for this visit only */
    }
    setHidden(true);
  };

  const onInstall = async () => {
    if (mode === 'ios') {
      setIosOpen(true);
      return;
    }
    const accepted = await promptInstall();
    if (!accepted) dismiss();
  };

  const visible = ready && !hidden && mode !== null && !isQuietRoute(path);

  return (
    <>
      {visible && (
        <div
          role="region"
          aria-label={l.bannerTitle}
          className="fixed z-[10400] left-3 right-3 sm:left-auto sm:right-6 sm:w-[380px] apple-sheet-in"
          style={{ bottom: 'calc(var(--bottom-nav-h, 0px) + 12px + env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="flex items-center gap-3 rounded-[22px] bg-white/95 backdrop-blur-md border border-black/5 shadow-[0_12px_40px_rgba(30,20,24,0.18)] p-3 pr-2">
            <img src="/icons/icon-192.png" alt="" className="w-12 h-12 rounded-2xl shadow-md shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[13.5px] font-bold text-[#1E1418] leading-tight">{l.bannerTitle}</p>
              <p className="text-[11.5px] text-[#7A6A63] leading-snug mt-0.5">{l.bannerText}</p>
            </div>
            <button
              type="button"
              onClick={onInstall}
              className="shrink-0 min-h-[40px] px-3.5 rounded-full bg-[#1E1418] hover:bg-black text-white text-xs font-bold inline-flex items-center gap-1.5 active:scale-[0.97] transition-transform"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              {mode === 'ios' ? l.howTo : l.install}
            </button>
            <button
              type="button"
              onClick={dismiss}
              aria-label={l.later}
              title={l.later}
              className="shrink-0 w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center text-[#7A6A63]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      <IosInstallSheet
        open={iosOpen}
        onClose={() => {
          setIosOpen(false);
          dismiss();
        }}
      />
    </>
  );
};

export default InstallAppBanner;
