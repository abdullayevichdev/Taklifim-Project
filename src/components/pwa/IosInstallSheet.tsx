import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { PlusSquare, Share, X } from 'lucide-react';
import { useLanguage } from '../../locales';
import { getPortalRoot } from '../../utils/portalRoot';
import { pwaTexts } from './pwaTexts';

/** Step-by-step "Add to Home Screen" guide for iPhone / iPad Safari. */
export const IosInstallSheet: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { language } = useLanguage();
  const l = pwaTexts(language);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const root = getPortalRoot();
  if (!root) return null;

  const steps = [
    { icon: <Share className="w-5 h-5 text-[#0A84FF]" aria-hidden="true" />, text: l.iosStep1 },
    { icon: <PlusSquare className="w-5 h-5 text-[#1E1418]" aria-hidden="true" />, text: l.iosStep2 },
    { icon: <span className="text-[13px] font-bold text-[#0A84FF]">Add</span>, text: l.iosStep3 },
  ];

  return createPortal(
    <div className="fixed inset-0 z-[10600] flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label={l.iosTitle}>
      <div className="absolute inset-0 bg-black/45 apple-backdrop-in" onClick={onClose} />
      <div className="relative w-full sm:max-w-sm bg-[#FBF9F8] rounded-t-[28px] sm:rounded-[28px] shadow-2xl apple-sheet-in px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src="/icons/icon-192.png" alt="" className="w-11 h-11 rounded-2xl shadow-md" />
            <h2 className="font-bold text-lg text-[#1E1418]">{l.iosTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={l.close}
            className="w-9 h-9 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <ol className="mt-4 space-y-2.5">
          {steps.map((s, i) => (
            <li key={i} className="flex items-center gap-3 rounded-2xl bg-white border border-black/5 px-3.5 py-3">
              <span className="w-7 h-7 rounded-full bg-[#C64873] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {i + 1}
              </span>
              <span className="flex-1 text-[13.5px] leading-snug text-[#1E1418]">{s.text}</span>
              <span className="w-9 h-9 rounded-xl bg-[#F3EEEA] flex items-center justify-center shrink-0">{s.icon}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-[12px] leading-relaxed text-[#7A6A63]">{l.iosNote}</p>
      </div>
    </div>,
    root
  );
};

export default IosInstallSheet;
