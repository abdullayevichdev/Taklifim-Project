import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';

export interface PhoneVideoProps {
  src: string;
  poster: string;
  soundOnLabel: string;
  soundOffLabel: string;
  playLabel: string;
  /** Accessible name of the video. */
  label?: string;
  /**
   * What fills the screen around the 9:16 picture: a solid color, or (default) a
   * blurred copy of the poster so the phone screen never shows hard bars.
   */
  backdropColor?: string;
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
}

/** Only one video on the page plays with sound: unmuting one mutes the others. */
const soundListeners = new Map<symbol, () => void>();
function claimSound(owner: symbol) {
  soundListeners.forEach((mute, id) => {
    if (id !== owner) mute();
  });
}

/**
 * A promo video for a phone mockup screen.
 * Starts muted (browsers block autoplay with sound), loads and plays only while on
 * screen, pauses in hidden tabs; a sound button or a tap on the video turns audio on.
 * The whole 9:16 picture stays visible, so text near the video's edges is never cut.
 */
export const PhoneVideo: React.FC<PhoneVideoProps> = ({
  src,
  poster,
  soundOnLabel,
  soundOffLabel,
  playLabel,
  label = 'TASHRIFIM',
  backdropColor,
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const idRef = useRef<symbol>(Symbol('phone-video'));
  const [loadVideo, setLoadVideo] = useState(false);
  const [inView, setInView] = useState(false);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  // With reduced motion the video waits for an explicit tap instead of autoplaying.
  const [userStarted, setUserStarted] = useState(() => !prefersReducedMotion());

  // Register so another video taking the sound can mute this one.
  useEffect(() => {
    const id = idRef.current;
    soundListeners.set(id, () => {
      const v = videoRef.current;
      if (v && !v.muted) {
        v.muted = true;
        setMuted(true);
      }
    });
    return () => {
      soundListeners.delete(id);
    };
  }, []);

  // Attach the source only once the phone gets near the viewport, and track visibility.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setLoadVideo(true);
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setLoadVideo(true);
      },
      { rootMargin: '200px 0px', threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Play while visible (and allowed), pause otherwise.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !loadVideo) return;
    if (inView && userStarted && !document.hidden) {
      v.play().catch(() => {
        // Playback with sound refused: fall back to muted playback.
        if (!v.muted) {
          v.muted = true;
          setMuted(true);
          v.play().catch(() => undefined);
        }
      });
    } else {
      v.pause();
    }
  }, [inView, loadVideo, userStarted]);

  // Pause when the tab is hidden, resume when it comes back into view.
  useEffect(() => {
    const onVisibility = () => {
      const v = videoRef.current;
      if (!v) return;
      if (document.hidden) v.pause();
      else if (inView && userStarted) v.play().catch(() => undefined);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [inView, userStarted]);

  const toggleSound = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    const next = !v.muted;
    v.muted = next;
    setMuted(next);
    if (!next) {
      claimSound(idRef.current);
      if (v.volume === 0) v.volume = 1;
      setUserStarted(true);
      v.play().catch(() => undefined);
    }
  }, []);

  const start = useCallback(() => {
    setLoadVideo(true);
    setUserStarted(true);
  }, []);

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0 overflow-hidden"
      style={{ backgroundColor: backdropColor || '#1A1216' }}
    >
      {!backdropColor && (
        <img
          src={poster}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-90 pointer-events-none"
        />
      )}

      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-contain cursor-pointer"
        style={{ transform: 'translateZ(0)' }}
        src={loadVideo ? src : undefined}
        poster={poster}
        muted
        loop
        playsInline
        preload={loadVideo ? 'auto' : 'none'}
        disablePictureInPicture
        controlsList="nodownload noplaybackrate noremoteplayback"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onClick={userStarted ? toggleSound : start}
        aria-label={label}
      />

      {!userStarted && !playing && (
        <button
          type="button"
          onClick={start}
          className="absolute inset-0 z-20 flex items-center justify-center cursor-pointer"
          aria-label={playLabel}
        >
          <span className="w-16 h-16 rounded-full bg-white/90 text-[#B84C6E] flex items-center justify-center shadow-xl">
            <Play className="w-7 h-7 translate-x-0.5" fill="currentColor" />
          </span>
        </button>
      )}

      {userStarted && (
        <button
          type="button"
          onClick={toggleSound}
          className="absolute z-30 bottom-5 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1E1317]/70 hover:bg-[#1E1317]/85 backdrop-blur-md border border-white/25 text-white text-[12px] font-bold tracking-wide shadow-lg transition-colors cursor-pointer whitespace-nowrap"
          aria-pressed={!muted}
        >
          {muted ? (
            <>
              <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{soundOnLabel}</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{soundOffLabel}</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default PhoneVideo;
