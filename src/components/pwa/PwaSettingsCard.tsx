import React, { useCallback, useEffect, useReducer, useState } from 'react';
import { Bell, BellOff, CheckCircle2, Download, Loader2, Send, Smartphone, X } from 'lucide-react';
import { useLanguage } from '../../locales';
import { useAuth } from '../../context/AuthContext';
import { getAuthHeaders } from '../../services/api';
import {
  canPromptInstall,
  disablePush,
  enablePush,
  getCurrentSubscription,
  getNotificationPermission,
  getPushConfig,
  getPushSupport,
  isInstalled,
  isIos,
  isIosSafari,
  promptInstall,
  sendTestPush,
  subscribePwa,
} from '../../pwa/pwa';
import { IosInstallSheet } from './IosInstallSheet';
import { pwaTexts } from './pwaTexts';

const NUDGE_KEY = 'tashrifim:push-nudge-dismissed';

type PushState = 'loading' | 'not-ready' | 'unsupported' | 'ios-needs-install' | 'denied' | 'on' | 'off';

function usePushState() {
  const [state, setState] = useState<PushState>('loading');

  const refresh = useCallback(async () => {
    const support = getPushSupport();
    if (support !== 'supported') {
      setState(support);
      return;
    }
    const config = await getPushConfig();
    if (!config.enabled) {
      setState('not-ready');
      return;
    }
    const permission = getNotificationPermission();
    if (permission === 'denied') {
      setState('denied');
      return;
    }
    const sub = permission === 'granted' ? await getCurrentSubscription() : null;
    setState(sub ? 'on' : 'off');
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { state, setState, refresh };
}

/**
 * "App & notifications" card for the customer dashboard.
 * `compact` renders a one-line nudge (overview tab) that hides itself once push is on or dismissed.
 */
export const PwaSettingsCard: React.FC<{ compact?: boolean; className?: string }> = ({ compact = false, className = '' }) => {
  const { language } = useLanguage();
  const { showToast } = useAuth();
  const l = pwaTexts(language);
  const { state, setState, refresh } = usePushState();
  const [busy, setBusy] = useState<'enable' | 'disable' | 'test' | null>(null);
  const [iosOpen, setIosOpen] = useState(false);
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const [nudgeHidden, setNudgeHidden] = useState(() => {
    try {
      return localStorage.getItem(NUDGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => subscribePwa(rerender), []);

  const onEnable = async () => {
    if (busy) return;
    setBusy('enable');
    try {
      const result = await enablePush(language, getAuthHeaders);
      if (result.ok) {
        setState('on');
        showToast(l.toastEnabled, 'success');
        void sendTestPush(getAuthHeaders);
        return;
      }
      switch (result.reason) {
        case 'denied':
          setState('denied');
          break;
        case 'dismissed':
          showToast(l.toastDismissed, 'info');
          break;
        case 'auth':
          showToast(l.toastAuth, 'error');
          break;
        case 'ios-needs-install':
        case 'unsupported':
          setState(result.reason);
          break;
        case 'not-configured':
          setState('not-ready');
          break;
        default:
          showToast(l.toastFailed, 'error');
      }
    } finally {
      setBusy(null);
    }
  };

  const onDisable = async () => {
    if (busy) return;
    setBusy('disable');
    try {
      await disablePush(getAuthHeaders);
      showToast(l.toastDisabled, 'info');
    } finally {
      setBusy(null);
      void refresh();
    }
  };

  const onTest = async () => {
    if (busy) return;
    setBusy('test');
    try {
      const delivered = await sendTestPush(getAuthHeaders);
      showToast(delivered > 0 ? l.toastTestSent : l.toastTestNone, delivered > 0 ? 'success' : 'error');
    } finally {
      setBusy(null);
    }
  };

  const onInstall = async () => {
    if (canPromptInstall()) {
      await promptInstall();
      rerender();
    } else if (isIos()) {
      setIosOpen(true);
    }
  };

  /* ── Compact nudge for the overview tab ─────────────────────────────── */
  if (compact) {
    const canAct = state === 'off' || (state === 'ios-needs-install' && isIosSafari());
    if (nudgeHidden || !canAct) return null;
    return (
      <div className={`flex items-center gap-3 rounded-3xl bg-gradient-to-r from-[#FDF1F5] to-[#FFF8F0] border border-[#C64873]/15 px-4 py-3 shadow-sm ${className}`}>
        <span className="w-10 h-10 rounded-2xl bg-[#C64873] text-white flex items-center justify-center shrink-0 shadow-md">
          <Bell className="w-5 h-5" aria-hidden="true" />
        </span>
        <p className="flex-1 min-w-0 text-[13px] font-semibold text-[#1E1418] leading-snug">
          {state === 'ios-needs-install' ? l.pushIosInstall : l.nudgeText}
        </p>
        <button
          type="button"
          onClick={state === 'ios-needs-install' ? () => setIosOpen(true) : onEnable}
          disabled={busy !== null}
          className="shrink-0 min-h-[40px] px-4 rounded-full bg-[#1E1418] hover:bg-black text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
        >
          {busy === 'enable' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
          {state === 'ios-needs-install' ? l.howTo : l.enable}
        </button>
        <button
          type="button"
          aria-label={l.close}
          onClick={() => {
            try {
              localStorage.setItem(NUDGE_KEY, '1');
            } catch {
              /* ignore */
            }
            setNudgeHidden(true);
          }}
          className="shrink-0 w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center text-[#7A6A63]"
        >
          <X className="w-4 h-4" />
        </button>
        <IosInstallSheet open={iosOpen} onClose={() => setIosOpen(false)} />
      </div>
    );
  }

  /* ── Full card for the settings tab ─────────────────────────────────── */
  const installed = isInstalled();
  const pushHint =
    state === 'unsupported'
      ? l.pushUnsupported
      : state === 'ios-needs-install'
        ? l.pushIosInstall
        : state === 'denied'
          ? l.pushDenied
          : state === 'not-ready'
            ? l.pushNotReady
            : l.pushWhat;

  return (
    <div className={`rounded-3xl bg-white/70 border border-black/5 p-5 space-y-4 ${className}`}>
      <div>
        <h3 className="font-bold text-[15px] text-[#1E1418]">{l.cardTitle}</h3>
        <p className="text-[12px] text-[#4A383F] mt-0.5 leading-snug">{l.cardSubtitle}</p>
      </div>

      {/* Install */}
      <div className="flex items-center gap-3">
        <span className="w-10 h-10 rounded-2xl bg-[#F3EEEA] flex items-center justify-center shrink-0">
          <Smartphone className="w-5 h-5 text-[#9E3E60]" aria-hidden="true" />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-[#1E1418]">{l.appRow}</p>
          {!installed && !canPromptInstall() && !isIos() && (
            <p className="text-[11.5px] text-[#7A6A63] leading-snug mt-0.5">{l.appBrowserHint}</p>
          )}
          {!installed && isIos() && !isIosSafari() && (
            <p className="text-[11.5px] text-[#7A6A63] leading-snug mt-0.5">{l.iosOpenInSafari}</p>
          )}
        </div>
        {installed ? (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> {l.appInstalled}
          </span>
        ) : canPromptInstall() || isIosSafari() ? (
          <button
            type="button"
            onClick={onInstall}
            className="shrink-0 min-h-[40px] px-4 rounded-full bg-[#1E1418] hover:bg-black text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            {canPromptInstall() ? l.install : l.howTo}
          </button>
        ) : null}
      </div>

      {/* Notifications */}
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-2xl bg-[#F3EEEA] flex items-center justify-center shrink-0">
          {state === 'on' ? (
            <Bell className="w-5 h-5 text-[#9E3E60]" aria-hidden="true" />
          ) : (
            <BellOff className="w-5 h-5 text-[#9E3E60]" aria-hidden="true" />
          )}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-[#1E1418]">
            {l.pushRow}
            {(state === 'on' || state === 'off') && (
              <span className={`ml-2 text-[11px] font-bold ${state === 'on' ? 'text-emerald-700' : 'text-[#7A6A63]'}`}>
                {state === 'on' ? l.pushOn : l.pushOff}
              </span>
            )}
          </p>
          <p className="text-[11.5px] text-[#7A6A63] leading-snug mt-0.5">{pushHint}</p>
          {state === 'on' && (
            <button
              type="button"
              onClick={onTest}
              disabled={busy !== null}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#9E3E60] disabled:opacity-60"
            >
              {busy === 'test' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" aria-hidden="true" />}
              {l.test}
            </button>
          )}
        </div>
        {state === 'loading' ? (
          <Loader2 className="w-5 h-5 animate-spin text-[#7A6A63] shrink-0" />
        ) : state === 'on' ? (
          <button
            type="button"
            onClick={onDisable}
            disabled={busy !== null}
            className="shrink-0 min-h-[40px] px-4 rounded-full bg-black/5 hover:bg-black/10 text-[#1E1418] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            {busy === 'disable' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
            {l.disable}
          </button>
        ) : state === 'off' ? (
          <button
            type="button"
            onClick={onEnable}
            disabled={busy !== null}
            className="shrink-0 min-h-[40px] px-4 rounded-full bg-[#C64873] hover:bg-[#B03C64] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            {busy === 'enable' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Bell className="w-3.5 h-3.5" aria-hidden="true" />}
            {l.enable}
          </button>
        ) : state === 'ios-needs-install' && isIosSafari() ? (
          <button
            type="button"
            onClick={() => setIosOpen(true)}
            className="shrink-0 min-h-[40px] px-4 rounded-full bg-[#1E1418] text-white text-xs font-bold"
          >
            {l.howTo}
          </button>
        ) : null}
      </div>

      <IosInstallSheet open={iosOpen} onClose={() => setIosOpen(false)} />
    </div>
  );
};

export default PwaSettingsCard;
