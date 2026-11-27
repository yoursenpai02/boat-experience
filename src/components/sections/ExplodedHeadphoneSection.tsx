import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'motion/react';
import { EXPLODED_FRAMES } from 'virtual:exploded-frames';
import { FrameSequenceEngine } from '../../lib/frameSequenceEngine';

gsap.registerPlugin(ScrollTrigger);

interface ExplodedChapter {
  id: string;
  label: string;
  headlineTop: string;
  headlineBottom: string;
  supportingText: string;
  componentSummary: string[];
}

interface ComponentAnnotation {
  id: string;
  name: string;
  chapterIndices: number[];
  /** Percentage coordinates within the drawn 16:9 headphone assembly area */
  xPct: number;
  yPct: number;
  lineDir: 'left' | 'right';
}

const EXPLODED_CHAPTERS: ExplodedChapter[] = [
  {
    id: 'exploded-ch-01',
    label: '01 / INSIDE THE SOUND',
    headlineTop: 'BEAUTY OUTSIDE.',
    headlineBottom: 'ENGINEERING WITHIN.',
    supportingText: 'Discover the details behind every beat.',
    componentSummary: ['Outer Housing', 'Headband Structure'],
  },
  {
    id: 'exploded-ch-02',
    label: '02 / PRECISION ACOUSTICS',
    headlineTop: 'WHERE SOUND',
    headlineBottom: 'BEGINS.',
    supportingText: 'Explore the acoustic engineering behind the listening experience.',
    componentSummary: ['Ear Cushion', 'Acoustic Driver'],
  },
  {
    id: 'exploded-ch-03',
    label: '03 / INTERNAL INTELLIGENCE',
    headlineTop: 'POWER IN',
    headlineBottom: 'EVERY COMPONENT.',
    supportingText: 'A carefully integrated system of electronics, acoustics, and design.',
    componentSummary: ['Electronic Circuitry', 'Headband Structure', 'Acoustic Driver'],
  },
  {
    id: 'exploded-ch-04',
    label: '04 / CRAFTED TO FEEL',
    headlineTop: 'EVERY DETAIL',
    headlineBottom: 'MATTERS.',
    supportingText: 'Thoughtfully designed, from the inside out.',
    componentSummary: ['Speaker Diaphragm', 'Outer Housing', 'Ear Cushion'],
  },
  {
    id: 'exploded-ch-05',
    label: '05 / ENGINEERED AS ONE',
    headlineTop: 'EVERY PART.',
    headlineBottom: 'ONE EXPERIENCE.',
    supportingText: 'Engineered to feel.',
    componentSummary: ['Outer Housing', 'Headband Structure'],
  },
];

const COMPONENT_ANNOTATIONS: ComponentAnnotation[] = [
  {
    id: 'ann-housing-start',
    name: 'Outer Housing',
    chapterIndices: [1, 3],
    xPct: 76,
    yPct: 68,
    lineDir: 'right',
  },
  {
    id: 'ann-cushion',
    name: 'Ear Cushion',
    chapterIndices: [1, 3],
    xPct: 40,
    yPct: 74,
    lineDir: 'left',
  },
  {
    id: 'ann-pcb',
    name: 'Electronic Circuitry',
    chapterIndices: [2],
    xPct: 27,
    yPct: 64,
    lineDir: 'left',
  },
  {
    id: 'ann-headband',
    name: 'Headband Structure',
    chapterIndices: [2],
    xPct: 63,
    yPct: 20,
    lineDir: 'right',
  },
  {
    id: 'ann-driver',
    name: 'Acoustic Driver',
    chapterIndices: [2],
    xPct: 44,
    yPct: 68,
    lineDir: 'left',
  },
  {
    id: 'ann-diaphragm',
    name: 'Speaker Diaphragm',
    chapterIndices: [3],
    xPct: 60,
    yPct: 60,
    lineDir: 'right',
  },
];

/**
 * Maps scroll progress (0..1) through the exploded-view sequence:
 * 0.00..0.58 -> forward disassembly (frame 0 -> final exploded frame)
 * 0.58..0.76 -> subtle material inspection return (final -> ~62%)
 * 0.76..1.00 -> mechanical reassembly back to exact frame 0
 */
function frameIndexForExplodedProgress(progress: number, totalFrames: number): number {
  if (totalFrames <= 1) return 0;
  const maxIdx = totalFrames - 1;
  const p = Math.max(0, Math.min(1, progress));

  if (p <= 0.58) {
    return Math.round((p / 0.58) * maxIdx);
  }
  if (p <= 0.76) {
    const t = (p - 0.58) / 0.18;
    const peakReturnIdx = Math.round(maxIdx * 0.62);
    return Math.round(maxIdx - t * (maxIdx - peakReturnIdx));
  }
  const t = (p - 0.76) / 0.24;
  const reassembleStart = Math.round(maxIdx * 0.62);
  return Math.max(0, Math.round(reassembleStart * (1 - t)));
}

function chapterForExplodedProgress(progress: number): number {
  if (progress < 0.15) return 0;
  if (progress < 0.35) return 1;
  if (progress < 0.55) return 2;
  if (progress < 0.75) return 3;
  return 4;
}

export const ExplodedHeadphoneSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const desktopCanvasRef = useRef<HTMLCanvasElement>(null);
  const mobileCanvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<FrameSequenceEngine | null>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);

  const targetFrameRef = useRef(0);
  const lastDrawnFrameRef = useRef(-1);
  const needsDrawRef = useRef(true);
  const isSectionVisibleRef = useRef(false);
  const isWarmedRef = useRef(false);
  const rafRef = useRef(0);

  const [activeChapter, setActiveChapter] = useState(0);
  const [reducedMotionMode, setReducedMotionMode] = useState(false);

  // Separate bounded image cache + proximity-triggered progressive loading (zero initial hero delay)
  useEffect(() => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReducedMotionMode(isReduced);

    const isCoarseOrNarrow =
      window.matchMedia('(max-width: 1023px)').matches ||
      window.matchMedia('(pointer: coarse)').matches;

    const engine = new FrameSequenceEngine(EXPLODED_FRAMES, {
      maxCacheSize: isCoarseOrNarrow ? 75 : 140,
      maxConcurrent: isCoarseOrNarrow ? 4 : 6,
      keyframeCount: isCoarseOrNarrow ? 12 : 18,
      onFrameLoaded: (loadedIdx) => {
        if (Math.abs(loadedIdx - targetFrameRef.current) <= 4) {
          needsDrawRef.current = true;
        }
      },
    });
    engineRef.current = engine;

    const staticPreviewIdx =
      EXPLODED_FRAMES.length > 0 ? Math.round((EXPLODED_FRAMES.length - 1) * 0.55) : 0;

    const drawToCanvas = (canvas: HTMLCanvasElement | null, frameIndex: number) => {
      if (!canvas) return false;
      const drawable = engine.getDrawableFrame(frameIndex);
      if (!drawable) return false;

      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return false;

      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.round(rect.width * dpr);
      const ch = Math.round(rect.height * dpr);

      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      const img = drawable.image;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      if (iw === 0 || ih === 0) return false;

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, cw, ch);

      const scale = Math.min(cw / iw, ch / ih);
      const drawW = iw * scale;
      const drawH = ih * scale;
      const dx = (cw - drawW) * 0.5;
      const dy = (ch - drawH) * 0.5;

      ctx.drawImage(img, dx, dy, drawW, drawH);
      return drawable.index;
    };

    const renderTick = () => {
      if (!isSectionVisibleRef.current) return;

      const target = isReduced ? staticPreviewIdx : targetFrameRef.current;
      if (needsDrawRef.current || target !== lastDrawnFrameRef.current) {
        const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
        const activeCanvas = isDesktop ? desktopCanvasRef.current : mobileCanvasRef.current;
        const drawnIdx = drawToCanvas(activeCanvas, target);
        if (drawnIdx !== false) {
          lastDrawnFrameRef.current = drawnIdx;
          needsDrawRef.current = drawnIdx !== target;
        }
      }

      rafRef.current = window.requestAnimationFrame(renderTick);
    };

    // Proximity-based preloading: do not load during Hero initial paint; start ~900px before reaching section
    const proximityObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !isWarmedRef.current) {
          isWarmedRef.current = true;
          const critical = isReduced ? [staticPreviewIdx] : [0];
          void engine.preloadCritical(critical).then(() => {
            needsDrawRef.current = true;
            const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
            drawToCanvas(
              isDesktop ? desktopCanvasRef.current : mobileCanvasRef.current,
              isReduced ? staticPreviewIdx : targetFrameRef.current
            );
            if (!isReduced) {
              engine.warmKeyframes();
            }
          });
        }
      },
      { rootMargin: '900px 0px' }
    );

    const activeObserver = new IntersectionObserver(
      ([entry]) => {
        const inView = entry?.isIntersecting ?? false;
        isSectionVisibleRef.current = inView;
        engine.setPaused(!inView);
        window.cancelAnimationFrame(rafRef.current);
        if (inView) {
          needsDrawRef.current = true;
          rafRef.current = window.requestAnimationFrame(renderTick);
        }
      },
      { rootMargin: '200px 0px' }
    );

    if (sectionRef.current) {
      proximityObserver.observe(sectionRef.current);
      activeObserver.observe(sectionRef.current);
    }

    const onResize = () => {
      needsDrawRef.current = true;
      lastDrawnFrameRef.current = -1;
    };

    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      proximityObserver.disconnect();
      activeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(rafRef.current);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Independent GSAP ScrollTrigger pinning + bidirectional exploded scrub (~400vh desktop, compact mobile)
  useEffect(() => {
    const el = sectionRef.current;
    const totalFrames = EXPLODED_FRAMES.length;
    if (!el || totalFrames === 0) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActiveChapter(2);
      return;
    }

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 1024px)',
        isMobile: '(max-width: 1023px)',
      },
      (context) => {
        const isMobile = Boolean(context.conditions?.isMobile);
        const scrollDistance = isMobile
          ? Math.max(1750, Math.round(window.innerHeight * 2.35))
          : Math.max(3200, Math.round(window.innerHeight * 3.85));

        ScrollTrigger.create({
          trigger: el,
          start: 'top top',
          end: `+=${scrollDistance}`,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          scrub: true,
          refreshPriority: 9,
          onUpdate: (self) => {
            const p = self.progress;
            if (progressFillRef.current) {
              progressFillRef.current.style.transform = `scaleX(${p})`;
            }

            const rawIdx = frameIndexForExplodedProgress(p, totalFrames);
            const prevIdx = targetFrameRef.current;
            if (rawIdx !== prevIdx) {
              const dir: 1 | -1 = rawIdx >= prevIdx ? 1 : -1;
              targetFrameRef.current = rawIdx;
              needsDrawRef.current = true;
              engineRef.current?.requestWindow(rawIdx, dir, 1);
            }

            const nextChapter = chapterForExplodedProgress(p);
            setActiveChapter((prev) => (prev === nextChapter ? prev : nextChapter));
          },
        });
      }
    );

    ScrollTrigger.refresh();

    return () => {
      mm.revert();
    };
  }, []);

  const currentChapter = EXPLODED_CHAPTERS[activeChapter] ?? EXPLODED_CHAPTERS[0];
  const visibleAnnotations = reducedMotionMode
    ? COMPONENT_ANNOTATIONS.filter((a) => a.chapterIndices.includes(2))
    : COMPONENT_ANNOTATIONS.filter((a) => a.chapterIndices.includes(activeChapter)).slice(0, 3);

  const renderChapterHeadline = (chapter: ExplodedChapter, centered = false) => (
    <motion.div
      key={chapter.id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
      className={`flex flex-col ${centered ? 'items-center text-center' : 'items-start text-left'}`}
    >
      <motion.span
        initial={{ opacity: 0, x: centered ? 0 : -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.04 }}
        className="font-mono-tech text-[11px] tracking-[0.22em] text-[#E31E24] uppercase mb-2.5 font-semibold"
      >
        {chapter.label}
      </motion.span>

      <h2 className="font-display uppercase leading-[0.9] tracking-[0.02em] text-[#F5F5F5] [text-wrap:balance]">
        <span className="block overflow-hidden">
          <motion.span
            initial={{ y: '100%' }}
            animate={{ y: '0%' }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="block text-[clamp(1.75rem,3.2vw,3rem)]"
          >
            {chapter.headlineTop}
          </motion.span>
        </span>
        <span className="block overflow-hidden mt-0.5">
          <motion.span
            initial={{ y: '100%' }}
            animate={{ y: '0%' }}
            transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="block text-[clamp(1.75rem,3.2vw,3rem)] text-[#E31E24]"
          >
            {chapter.headlineBottom}
          </motion.span>
        </span>
      </h2>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, delay: 0.12 }}
        className="mt-3 max-w-xs text-xs sm:text-sm text-[#929292] leading-relaxed"
      >
        {chapter.supportingText}
      </motion.p>
    </motion.div>
  );

  return (
    <section
      id="inside-the-sound"
      ref={sectionRef}
      aria-label="Exploded headphone engineering exhibition"
      className="relative h-svh min-h-[600px] w-full overflow-hidden bg-[#000000] text-[#F5F5F5] select-none border-t border-white/10"
    >
      {/* Desktop Exhibition Composition (lg+): Full pure-black canvas + masked outer blend + top-left narrative + component callouts */}
      <div className="hidden lg:block relative h-full w-full bg-[#000000]">
        {/* Edge-feathered 16:9 Canvas Stage */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 84% 85% at 49% 50%, #000000 66%, transparent 98%)',
            maskImage:
              'radial-gradient(ellipse 84% 85% at 49% 50%, #000000 66%, transparent 98%)',
          }}
        >
          <canvas
            ref={desktopCanvasRef}
            aria-label="Scroll-driven exploded view visualization showing internal headphone components"
            className="h-full w-full block"
          />
        </div>

        {/* Technical Component Labels anchored within an aspect-aligned 16:9 overlay box */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <div className="relative w-full h-full max-w-[177.78vh] max-h-[56.25vw]">
            <AnimatePresence>
              {visibleAnnotations.map((ann) => (
                <motion.div
                  key={`${ann.id}-${activeChapter}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                  style={{ left: `${ann.xPct}%`, top: `${ann.yPct}%` }}
                  className="absolute -translate-y-1/2 flex items-center"
                >
                  {ann.lineDir === 'left' ? (
                    <div className="flex items-center -translate-x-full">
                      <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#F5F5F5] bg-[#000000]/80 px-2 py-1 border border-white/15 whitespace-nowrap">
                        {ann.name}
                      </span>
                      <span className="h-[1px] w-7 bg-white/40" />
                      <span className="h-2 w-2 rounded-full bg-[#E31E24] ring-4 ring-[#E31E24]/25 shrink-0" />
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <span className="h-2 w-2 rounded-full bg-[#E31E24] ring-4 ring-[#E31E24]/25 shrink-0" />
                      <span className="h-[1px] w-7 bg-white/40" />
                      <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#F5F5F5] bg-[#000000]/80 px-2 py-1 border border-white/15 whitespace-nowrap">
                        {ann.name}
                      </span>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Single Active Chapter Lockup in Negative Space Beside Headband */}
        <div className="pointer-events-none relative z-20 mx-auto h-full max-w-[1440px] px-10 xl:px-14">
          <div className="pt-24 xl:pt-28 max-w-[300px]">
            <p className="font-mono-tech text-[10px] tracking-[0.24em] text-[#929292] uppercase mb-4">
              boAt / INSIDE THE SOUND
            </p>
            <AnimatePresence mode="wait">
              {renderChapterHeadline(currentChapter, false)}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Layout (< lg): Centered canvas + compact component strip + below-product text */}
      <div className="flex lg:hidden h-full w-full flex-col justify-between bg-[#000000] pt-16 pb-11 px-4">
        <div className="text-center pt-1">
          <p className="font-mono-tech text-[10px] tracking-[0.22em] text-[#929292] uppercase">
            boAt / INSIDE THE SOUND
          </p>
        </div>

        <div
          className="relative flex-1 min-h-[220px] w-full flex items-center justify-center overflow-hidden"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 84% 84% at 50% 50%, #000000 62%, transparent 98%)',
            maskImage:
              'radial-gradient(ellipse 84% 84% at 50% 50%, #000000 62%, transparent 98%)',
          }}
        >
          <canvas
            ref={mobileCanvasRef}
            aria-label="Scroll-driven exploded view visualization showing internal headphone components"
            className="h-full w-full block"
          />
        </div>

        {/* Compact Mobile Component Pills + Chapter Copy (never overlaps headphone) */}
        <div className="shrink-0 flex flex-col items-center gap-3 pb-1">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {currentChapter.componentSummary.slice(0, 2).map((comp) => (
              <span
                key={comp}
                className="inline-flex items-center gap-1.5 border border-white/15 bg-[#080808] px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider text-[#F5F5F5]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#E31E24]" />
                {comp}
              </span>
            ))}
          </div>

          <div className="min-h-[125px] flex items-start justify-center">
            <AnimatePresence mode="wait">
              {renderChapterHeadline(currentChapter, true)}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Bottom Exhibition Progress Bar & Conceptual Visualization Disclosure */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3.5 z-20 mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-5 lg:px-14 font-mono-tech text-[10px] text-[#929292]">
        <div className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
          <span className="text-[#F5F5F5] font-semibold tabular-nums whitespace-nowrap">
            0{activeChapter + 1} / 05
          </span>
          <div className="w-20 sm:w-32 h-[2px] bg-white/15 overflow-hidden shrink-0" aria-hidden="true">
            <div
              ref={progressFillRef}
              className="h-full w-full bg-[#E31E24] origin-left"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>

        <span className="tracking-wider uppercase text-right truncate">
          Conceptual Visualization
        </span>
      </div>
    </section>
  );
};
