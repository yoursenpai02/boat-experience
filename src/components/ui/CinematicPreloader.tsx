import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HERO_FRAMES } from 'virtual:hero-frames';
import { BOAT_CATALOG } from '../../data/catalog';

const PRELOADER_SESSION_KEY = 'boat_sound_preloader_seen_v1';

interface CinematicPreloaderProps {
  onComplete: () => void;
}

export const CinematicPreloader: React.FC<CinematicPreloaderProps> = ({ onComplete }) => {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {
      return window.sessionStorage.getItem(PRELOADER_SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const finishingRef = useRef(false);

  useEffect(() => {
    if (!visible) {
      onCompleteRef.current();
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let exitTimer: number | null = null;
    let failSafeTimer: number | null = null;

    const flagshipImg = BOAT_CATALOG[0]?.image ?? HERO_FRAMES[0] ?? '';
    const firstHeroFrame = HERO_FRAMES[0] ?? flagshipImg;
    const criticalSources = Array.from(new Set([firstHeroFrame, flagshipImg].filter(Boolean)));
    let loadedUnits = 0;
    const totalUnits = criticalSources.length + 1;

    let realTarget = 18;
    const bumpUnit = () => {
      loadedUnits = Math.min(totalUnits, loadedUnits + 1);
      realTarget = Math.round((loadedUnits / totalUnits) * 100);
    };

    const preloadImage = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          bumpUnit();
          resolve();
        };
        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().catch(() => {}).finally(done);
          } else {
            done();
          }
        };
        img.onerror = done;
        img.src = src;
        if (img.complete) done();
      });

    const fontsGate =
      document.fonts && typeof document.fonts.ready?.then === 'function'
        ? document.fonts.ready.then(bumpUnit).catch(bumpUnit)
        : Promise.resolve().then(bumpUnit);

    let displayValue = 0;

    const finishLoading = () => {
      if (cancelled || finishingRef.current) return;
      finishingRef.current = true;
      realTarget = 100;
      setProgress(100);
      setExiting(true);
      try {
        window.sessionStorage.setItem(PRELOADER_SESSION_KEY, '1');
      } catch {
        // Ignore storage errors in private browsing
      }
      exitTimer = window.setTimeout(() => {
        if (!cancelled) {
          setVisible(false);
          onCompleteRef.current();
        }
      }, 260);
    };

    const tick = () => {
      if (cancelled || finishingRef.current) return;
      const diff = realTarget - displayValue;
      displayValue += diff > 0.4 ? diff * 0.28 : realTarget >= 100 ? 1 : 0;
      const clamped = Math.min(100, Math.round(displayValue));
      setProgress(clamped);

      if (clamped >= 100 && loadedUnits >= totalUnits) {
        finishLoading();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    Promise.all([fontsGate, ...criticalSources.map(preloadImage)]).then(() => {
      if (!cancelled) {
        realTarget = 100;
      }
    });

    failSafeTimer = window.setTimeout(() => {
      finishLoading();
    }, 1800);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      if (exitTimer !== null) window.clearTimeout(exitTimer);
      if (failSafeTimer !== null) window.clearTimeout(failSafeTimer);
    };
  }, [visible]);

  const previewHeadphone = HERO_FRAMES[0] ?? BOAT_CATALOG[0]?.image ?? '';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Initializing sound experience"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#000000] select-none ${
            exiting ? 'pointer-events-none' : ''
          }`}
        >
          {/* Small centered headphone rotating cleanly on pure black */}
          <motion.div
            animate={
              exiting
                ? { scale: 1.08, opacity: 0, y: -10 }
                : { scale: 1, opacity: 1, y: 0 }
            }
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            style={{ perspective: 900 }}
            className="flex items-center justify-center"
          >
            <motion.img
              src={previewHeadphone}
              alt="boAt wireless headphone"
              animate={exiting ? undefined : { rotateY: [0, 360] }}
              transition={
                exiting
                  ? undefined
                  : { duration: 4.8, repeat: Infinity, ease: 'linear' }
              }
              className="h-28 w-28 sm:h-32 sm:w-32 object-contain"
              style={{ transformStyle: 'preserve-3d' }}
            />
          </motion.div>

          {/* Minimal centered loading indicator underneath */}
          <motion.div
            animate={{ opacity: exiting ? 0 : 1, y: exiting ? 6 : 0 }}
            transition={{ duration: 0.18 }}
            className="mt-8 flex w-64 sm:w-72 flex-col items-center gap-3 text-center"
          >
            <div className="h-[2px] w-full overflow-hidden bg-[#181818]">
              <div
                className="h-full bg-[#E31E24] transition-[width] duration-100 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex w-full items-center justify-between font-mono-tech text-[10px] tracking-[0.18em] text-[#929292] uppercase whitespace-nowrap">
              <span>INITIALIZING SOUND EXPERIENCE</span>
              <span className="text-white font-semibold tabular-nums">{progress}%</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
