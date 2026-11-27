import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { HERO_FRAMES } from 'virtual:hero-frames';
import { FrameSequenceEngine } from '../../lib/frameSequenceEngine';
import { MagneticWrap } from '../ui/MagneticWrap';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  ready?: boolean;
}

interface HeroChapter {
  id: string;
  align: 'left' | 'right';
  eyebrow?: string;
  headlineTop: string;
  headlineBottom: string;
  accentBottom?: boolean;
  supportingText?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

const CHAPTERS: HeroChapter[] = [
  {
    id: 'chapter-01',
    align: 'left',
    eyebrow: 'boAt / ENGINEERED TO FEEL',
    headlineTop: "DON'T JUST HEAR.",
    headlineBottom: 'FEEL EVERYTHING.',
    ctaLabel: 'EXPLORE THE SOUND',
    ctaHref: '#products',
  },
  {
    id: 'chapter-02',
    align: 'right',
    headlineTop: 'SOUND IN',
    headlineBottom: 'EVERY DIMENSION.',
    accentBottom: true,
    supportingText: 'Designed to elevate every listening experience.',
  },
  {
    id: 'chapter-03',
    align: 'left',
    headlineTop: 'PRECISION IN',
    headlineBottom: 'EVERY DETAIL.',
    supportingText: 'Thoughtful design. Immersive sound.',
  },
  {
    id: 'chapter-04',
    align: 'right',
    headlineTop: 'YOUR WORLD.',
    headlineBottom: 'YOUR FREQUENCY.',
    accentBottom: true,
    ctaLabel: 'DISCOVER MORE',
    ctaHref: '#inside-the-sound',
  },
];

function chapterIndexForProgress(progress: number): number {
  if (progress < 0.24) return 0;
  if (progress < 0.52) return 1;
  if (progress < 0.78) return 2;
  return 3;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ ready = true }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const desktopCanvasRef = useRef<HTMLCanvasElement>(null);
  const mobileCanvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<FrameSequenceEngine | null>(null);

  const targetFrameRef = useRef(0);
  const lastDrawnFrameRef = useRef(-1);
  const lastDirectionRef = useRef<1 | -1>(1);
  const needsDrawRef = useRef(true);
  const isHeroVisibleRef = useRef(true);
  const rafRef = useRef(0);

  const [activeChapter, setActiveChapter] = useState(0);
  const [hasScrolled, setHasScrolled] = useState(false);

  // Initialize bounded directional frame engine & RAF canvas renderer
  useEffect(() => {
    const isCoarseOrNarrow =
      window.matchMedia('(max-width: 1023px)').matches ||
      window.matchMedia('(pointer: coarse)').matches;

    const engine = new FrameSequenceEngine(HERO_FRAMES, {
      maxCacheSize: isCoarseOrNarrow ? 85 : 155,
      maxConcurrent: isCoarseOrNarrow ? 4 : 6,
      keyframeCount: isCoarseOrNarrow ? 14 : 22,
      onFrameLoaded: (loadedIdx) => {
        if (Math.abs(loadedIdx - targetFrameRef.current) <= 4) {
          needsDrawRef.current = true;
        }
      },
    });
    engineRef.current = engine;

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

      // Pure #000000 backdrop matching source frames, maintaining exact proportions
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
      if (!isHeroVisibleRef.current) return;

      const target = targetFrameRef.current;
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

    // Load Frame 0 immediately, draw right away, then warm distributed keyframes
    void engine.preloadCritical([0]).then(() => {
      needsDrawRef.current = true;
      const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
      drawToCanvas(isDesktop ? desktopCanvasRef.current : mobileCanvasRef.current, targetFrameRef.current);
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(() => engine.warmKeyframes(), { timeout: 900 });
      } else {
        window.setTimeout(() => engine.warmKeyframes(), 220);
      }
    });

    const onResize = () => {
      needsDrawRef.current = true;
      lastDrawnFrameRef.current = -1;
    };

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        const inView = entry?.isIntersecting ?? true;
        isHeroVisibleRef.current = inView;
        engine.setPaused(!inView);
        window.cancelAnimationFrame(rafRef.current);
        if (inView) {
          needsDrawRef.current = true;
          rafRef.current = window.requestAnimationFrame(renderTick);
        }
      },
      { rootMargin: '150px 0px' }
    );

    if (sectionRef.current) {
      visibilityObserver.observe(sectionRef.current);
    }
    window.addEventListener('resize', onResize, { passive: true });
    rafRef.current = window.requestAnimationFrame(renderTick);

    return () => {
      visibilityObserver.disconnect();
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(rafRef.current);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // GSAP ScrollTrigger pinning + bidirectional frame & chapter synchronization
  useEffect(() => {
    const el = sectionRef.current;
    const totalFrames = HERO_FRAMES.length;
    if (!el || totalFrames === 0) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      targetFrameRef.current = 0;
      needsDrawRef.current = true;
      setActiveChapter(0);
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
        const frameStep = isMobile ? 2 : 1;
        const scrollDistance = isMobile
          ? Math.min(2000, Math.max(1300, Math.round(totalFrames * 1.85)))
          : Math.min(3600, Math.max(2200, Math.round(totalFrames * 3.4)));

        ScrollTrigger.create({
          trigger: el,
          start: 'top top',
          end: `+=${scrollDistance}`,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          scrub: true,
          refreshPriority: 10,
          onUpdate: (self) => {
            const p = self.progress;
            const rawIdx = Math.round(p * (totalFrames - 1));
            const quantized = isMobile
              ? Math.min(totalFrames - 1, Math.round(rawIdx / frameStep) * frameStep)
              : rawIdx;

            const prevTarget = targetFrameRef.current;
            if (quantized !== prevTarget) {
              const dir: 1 | -1 = quantized >= prevTarget ? 1 : -1;
              lastDirectionRef.current = dir;
              targetFrameRef.current = quantized;
              needsDrawRef.current = true;
              engineRef.current?.requestWindow(quantized, dir, frameStep);
            }

            const nextChapter = chapterIndexForProgress(p);
            setActiveChapter((prev) => (prev === nextChapter ? prev : nextChapter));
            setHasScrolled((prev) => (prev || p <= 0.02 ? prev : true));
          },
        });
      }
    );

    ScrollTrigger.refresh();

    return () => {
      mm.revert();
    };
  }, []);

  const currentChapter = CHAPTERS[activeChapter] ?? CHAPTERS[0];

  const renderChapterContent = (chapter: HeroChapter, desktopAlign: 'left' | 'right' | 'center') => {
    const alignmentClasses =
      desktopAlign === 'left'
        ? 'items-start text-left'
        : desktopAlign === 'right'
        ? 'items-end text-right'
        : 'items-center text-center';

    return (
      <motion.div
        key={chapter.id}
        initial={{ opacity: 0, y: 18 }}
        animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        exit={{ opacity: 0, y: -14 }}
        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
        className={`flex flex-col ${alignmentClasses}`}
      >
        {chapter.eyebrow && (
          <motion.span
            initial={{ opacity: 0, x: desktopAlign === 'right' ? 10 : -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: 0.04 }}
            className="font-mono-tech text-[11px] tracking-[0.22em] text-[#E31E24] uppercase mb-3"
          >
            {chapter.eyebrow}
          </motion.span>
        )}

        <h1 className="font-display uppercase leading-[0.9] tracking-[0.02em] text-white [text-wrap:balance]">
          <span className="block overflow-hidden">
            <motion.span
              initial={{ y: '100%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
              className="block text-[clamp(1.85rem,3.5vw,3.3rem)]"
            >
              {chapter.headlineTop}
            </motion.span>
          </span>
          <span className="block overflow-hidden mt-0.5">
            <motion.span
              initial={{ y: '100%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 0.48, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className={`block text-[clamp(1.85rem,3.5vw,3.3rem)] ${
                chapter.accentBottom ? 'text-[#E31E24]' : 'text-outline-white'
              }`}
            >
              {chapter.headlineBottom}
            </motion.span>
          </span>
        </h1>

        {chapter.supportingText && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.14 }}
            className="mt-4 max-w-xs sm:max-w-sm text-sm md:text-base text-[#A1A1AA] leading-relaxed"
          >
            {chapter.supportingText}
          </motion.p>
        )}

        {chapter.ctaLabel && chapter.ctaHref && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.16 }}
            className="mt-6"
          >
            <MagneticWrap strength={0.24}>
              <a
                href={chapter.ctaHref}
                className="group inline-flex h-11 items-center gap-3 bg-[#E31E24] hover:bg-[#B81419] px-6 text-xs sm:text-sm font-semibold tracking-wider text-white uppercase transition-colors duration-150 whitespace-nowrap active:scale-95"
              >
                <span>{chapter.ctaLabel}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
            </MagneticWrap>
          </motion.div>
        )}
      </motion.div>
    );
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative h-svh min-h-[580px] w-full overflow-hidden bg-[#000000] select-none"
    >
      {/* Desktop Layout (lg+): Full-stage centered pure-black canvas with non-overlapping flank chapters */}
      <div className="hidden lg:block relative h-full w-full bg-[#000000]">
        <div
          className="absolute inset-0 h-full w-full"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 88% 88% at 50% 50%, #000000 72%, transparent 99%)',
            maskImage:
              'radial-gradient(ellipse 88% 88% at 50% 50%, #000000 72%, transparent 99%)',
          }}
        >
          <canvas
            ref={desktopCanvasRef}
            aria-label="Interactive scroll-controlled 3D showcase of boAt wireless over-ear headphones"
            className="h-full w-full block"
          />
        </div>

        {/* Synchronized Left / Right Narrative Stage (Never overlaps center headphone) */}
        <div className="relative z-20 mx-auto h-full max-w-[1440px] px-8 xl:px-14 pointer-events-none">
          <div className="h-full flex items-center justify-between">
            {/* Left Flank: Chapters 01 & 03 */}
            <div className="w-[min(320px,24vw)] pointer-events-auto">
              <AnimatePresence mode="wait">
                {currentChapter.align === 'left' &&
                  renderChapterContent(currentChapter, 'left')}
              </AnimatePresence>
            </div>

            {/* Right Flank: Chapters 02 & 04 */}
            <div className="w-[min(320px,24vw)] flex justify-end pointer-events-auto">
              <AnimatePresence mode="wait">
                {currentChapter.align === 'right' &&
                  renderChapterContent(currentChapter, 'right')}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Layout (< lg): Dedicated non-overlapping headphone band + below-product story */}
      <div className="flex lg:hidden h-full w-full flex-col justify-between bg-[#000000] pt-16 pb-10 px-4">
        <div
          className="relative flex-1 min-h-[260px] w-full flex items-center justify-center overflow-hidden"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 82% 84% at 50% 50%, #000000 62%, transparent 98%)',
            maskImage:
              'radial-gradient(ellipse 82% 84% at 50% 50%, #000000 62%, transparent 98%)',
          }}
        >
          <canvas
            ref={mobileCanvasRef}
            aria-label="Interactive scroll-controlled 3D showcase of boAt wireless over-ear headphones"
            className="h-full w-full scale-[1.08] block"
          />
        </div>

        <div className="relative z-20 shrink-0 min-h-[185px] w-full flex flex-col items-center justify-start pt-3 pb-2">
          <AnimatePresence mode="wait">
            {renderChapterContent(currentChapter, 'center')}
          </AnimatePresence>
        </div>
      </div>

      {/* Minimal Scroll Chapter Telemetry Footer */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 mx-auto flex max-w-[1440px] items-center justify-between px-5 lg:px-14 font-mono-tech text-[11px] text-[#929292]">
        <div className="flex items-center gap-3">
          <span className="text-white font-semibold tabular-nums">
            0{activeChapter + 1} / 04
          </span>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {CHAPTERS.map((ch, idx) => (
              <span
                key={ch.id}
                className={`h-[2px] transition-all duration-300 ${
                  idx === activeChapter ? 'w-6 bg-[#E31E24]' : 'w-2 bg-white/25'
                }`}
              />
            ))}
          </div>
        </div>

        <a
          href="#technology"
          className={`pointer-events-auto inline-flex items-center gap-2 transition-opacity duration-300 hover:text-white ${
            hasScrolled ? 'opacity-70' : 'opacity-100'
          }`}
        >
          <span>Scroll to explore</span>
          <ArrowDown className="h-3.5 w-3.5 text-[#E31E24] animate-bounce" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
};
