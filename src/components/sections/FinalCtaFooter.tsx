import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, ArrowUpRight } from 'lucide-react';
import { MEDIA_ASSETS } from '../../data/catalog';
import { useSectionScrollChoreography } from '../../lib/scrollChoreography';
import { MaskedWords } from '../ui/AnimatedHeadline';
import { MagneticWrap } from '../ui/MagneticWrap';

export const FinalCtaFooter: React.FC = () => {
  const ctaRef = useRef<HTMLElement>(null);
  useSectionScrollChoreography(ctaRef);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [isFine, setIsFine] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setIsFine(fine && !reduced);
  }, []);

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!isFine || !ctaRef.current) return;
    const rect = ctaRef.current.getBoundingClientRect();
    setPointer({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-[#080808] text-white">
      {/* Final Cinematic CTA */}
      <section
        ref={ctaRef}
        onMouseMove={handleMove}
        onMouseLeave={() => setPointer({ x: 0, y: 0 })}
        className="relative min-h-[72vh] w-full overflow-hidden border-t border-white/10 flex items-center justify-center py-20 md:py-28"
      >
        {/* Full-Width Background Visual with Mouse Depth */}
        <div
          aria-hidden="true"
          style={{
            transform: isFine
              ? `scale(1.04) translate3d(${pointer.x * -14}px, ${pointer.y * -10}px, 0)`
              : undefined,
          }}
          className="pointer-events-none absolute inset-0 transition-transform duration-300 ease-out"
        >
          <img
            src={MEDIA_ASSETS.ctaVoid}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/55 to-[#080808]/80" />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(540px circle at 50% 52%, rgba(227, 30, 36, 0.24), transparent 68%)',
            }}
          />
        </div>

        {/* Expanding Concentric Acoustic Rings */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 700"
          fill="none"
          className="pointer-events-none absolute inset-0 m-auto h-full w-full opacity-75"
          preserveAspectRatio="xMidYMid slice"
        >
          <g transform="translate(600 350)">
            <circle
              r="150"
              stroke="#E31E24"
              strokeOpacity="0.45"
              className="animate-acoustic-ring"
            />
            <circle r="250" stroke="#FFFFFF" strokeOpacity="0.14" strokeDasharray="4 8" />
            <circle r="360" stroke="#E31E24" strokeOpacity="0.2" />
          </g>
        </svg>

        {/* Center Poster Typography & Action */}
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-5 text-center">
          <p
            data-gsap="eyebrow"
            className="font-mono-tech text-xs text-[#E31E24] uppercase tracking-widest mb-4"
          >
            Make Sound Visible
          </p>
          <h2 className="font-display text-[clamp(2.8rem,8vw,6.8rem)] uppercase leading-[0.9] text-white [text-wrap:balance]">
            <MaskedWords text="YOUR WORLD. YOUR FREQUENCY." accentIndices={[2, 3]} />
          </h2>
          <p
            data-gsap="line"
            className="mt-6 max-w-xl text-sm sm:text-base text-[#A1A1AA] leading-relaxed"
          >
            Explore the verified boAt lineup, shape your custom five-band EQ curve, or let our
            Frequency Finder match your next pair in seconds.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <MagneticWrap strength={0.26}>
              <a
                href="#finder"
                className="group inline-flex h-12 items-center gap-3 bg-[#E31E24] hover:bg-[#B81419] px-8 text-sm font-semibold uppercase tracking-wider text-white transition-all duration-150 whitespace-nowrap active:scale-95"
              >
                <span>FIND YOUR SOUND</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5"
                  aria-hidden="true"
                />
              </a>
            </MagneticWrap>

            <a
              href="#sound-lab"
              className="btn-secondary-sweep inline-flex h-12 items-center border border-white/25 bg-[#080808]/75 hover:border-white px-7 text-sm font-semibold uppercase tracking-wider text-white transition-colors whitespace-nowrap"
            >
              Open Sound Lab
            </a>
          </div>
        </div>
      </section>

      {/* Unified Editorial Footer */}
      <footer className="border-t border-white/10 bg-[#080808] py-12">
        <div className="mx-auto max-w-[1360px] px-5 md:px-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 border-b border-white/10 pb-8">
            <div>
              <a
                href="#home"
                className="font-display text-3xl tracking-wide text-white leading-none"
              >
                bo<span className="text-[#E31E24]">A</span>t
              </a>
              <p className="mt-2 font-mono-tech text-xs text-[#A1A1AA]">
                ENGINEERED TO FEEL · Interactive Single-Page Launch Concept
              </p>
            </div>

            <nav
              aria-label="Footer Navigation"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#A1A1AA]"
            >
              <a href="#home" className="hover:text-white transition-colors whitespace-nowrap">
                Home
              </a>
              <a href="#technology" className="hover:text-white transition-colors whitespace-nowrap">
                Story
              </a>
              <a href="#products" className="hover:text-white transition-colors whitespace-nowrap">
                Products
              </a>
              <a href="#sound-lab" className="hover:text-white transition-colors whitespace-nowrap">
                Sound Lab
              </a>
              <a href="#engineered" className="hover:text-white transition-colors whitespace-nowrap">
                Features
              </a>
              <a href="#finder" className="hover:text-white transition-colors whitespace-nowrap">
                Frequency Finder
              </a>
              <a href="#pricing" className="hover:text-white transition-colors whitespace-nowrap">
                Pricing
              </a>
              <a
                href="https://www.boat-lifestyle.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-white hover:text-[#E31E24] transition-colors whitespace-nowrap"
              >
                <span>Official boAt India</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </nav>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex h-10 items-center gap-2 border border-white/15 bg-[#101010] hover:border-[#E31E24] px-4 font-mono-tech text-xs uppercase tracking-wider text-white transition-colors cursor-pointer shrink-0"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3.5 w-3.5 text-[#E31E24]" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono-tech text-xs text-[#A1A1AA]">
            <p>
              Unofficial design competition concept created for portfolio &amp; creative showcase
              purposes. Not affiliated with or endorsed by Imagine Marketing Limited (boAt).
            </p>
            <span className="shrink-0">No real payment or personal data is collected.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
