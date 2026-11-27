import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Radio, ShieldCheck, Zap } from 'lucide-react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import { MEDIA_ASSETS, SAMPLE_COMMUNITY_STORIES } from '../../data/catalog';
import { useStore } from '../../context/StoreContext';
import { useSectionScrollChoreography } from '../../lib/scrollChoreography';
import { MaskedWords } from '../ui/AnimatedHeadline';

export const CommunitySection: React.FC = () => {
  const { openProductModal } = useStore();
  const sectionRef = useRef<HTMLElement>(null);
  useSectionScrollChoreography(sectionRef);
  const [storyIdx, setStoryIdx] = useState(0);
  const currentStory = SAMPLE_COMMUNITY_STORIES[storyIdx];

  const handleNext = () => {
    setStoryIdx((prev) => (prev + 1) % SAMPLE_COMMUNITY_STORIES.length);
  };

  const handlePrev = () => {
    setStoryIdx((prev) => (prev - 1 + SAMPLE_COMMUNITY_STORIES.length) % SAMPLE_COMMUNITY_STORIES.length);
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -50) handleNext();
    else if (info.offset.x > 50) handlePrev();
  };

  return (
    <section
      id="reviews"
      ref={sectionRef}
      className="relative bg-[#F5F5F5] text-[#080808] py-20 lg:py-28 scroll-mt-16 overflow-hidden border-t border-black/10"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Editorial Lifestyle Concept Visual */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 relative bg-[#080808] overflow-hidden border border-black/15"
          >
            <img
              data-gsap="parallax"
              data-speed="5"
              src={MEDIA_ASSETS.lifestyleIndia}
              alt="Young listener in urban India commuting at twilight with over-ear boAt-inspired headphones (concept scene)"
              loading="lazy"
              decoding="async"
              className="w-full h-[380px] sm:h-[480px] object-cover object-center opacity-90 scale-[1.06]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-black/35"
            />
            <div className="absolute top-5 left-5 px-3 py-1 bg-[#080808]/90 text-white font-mono-tech text-[10px] uppercase tracking-[0.2em] border border-white/15">
              Illustrative Lifestyle Concept
            </div>
            <div className="absolute bottom-6 left-6 right-6 text-white space-y-1">
              <p className="font-mono-tech text-[11px] text-[#E31E24] uppercase tracking-[0.18em]">
                MUMBAI · BENGALURU · PUNE · DELHI
              </p>
              <p className="font-heading text-xl sm:text-2xl font-bold">
                Built for the cadence of urban India.
              </p>
            </div>
          </motion.div>

          {/* Right Illustrative Listener Profiles Carousel (Supports Click + Drag Swipe) */}
          <div className="lg:col-span-6 space-y-8">
            <div>
              <p
                data-gsap="eyebrow"
                className="font-mono-tech text-xs tracking-[0.22em] text-[#E31E24] uppercase mb-3 font-bold"
              >
                06 // COMMUNITY &amp; HARDWARE SCENARIOS
              </p>
              <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight leading-[1.03]">
                <MaskedWords text="How everyday India tunes out noise." accentIndices={[3, 4, 5]} />
              </h2>
              <p className="font-mono-tech text-[11px] text-[#4A4A4A] mt-3 uppercase tracking-wider">
                Disclosure: Illustrative user scenarios mapped to verified hardware specs (not verified customer testimonials).
              </p>
            </div>

            <motion.div
              data-cursor="drag"
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.14}
              onDragEnd={handleDragEnd}
              className="bg-white border border-black/10 p-6 sm:p-8 shadow-xs min-h-[250px] flex flex-col justify-between gap-6 cursor-grab active:cursor-grabbing"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStory.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28 }}
                  className="space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#E31E24]">
                      {currentStory.city}
                    </span>
                    <span className="font-mono-tech text-[10px] uppercase tracking-wider px-2.5 py-1 bg-[#F5F5F5] text-[#080808] font-semibold">
                      {currentStory.focusMetric}
                    </span>
                  </div>

                  <p className="text-lg sm:text-xl font-medium text-[#080808] leading-snug">
                    &ldquo;{currentStory.quote}&rdquo;
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-black/10">
                    <div>
                      <p className="font-heading text-sm font-bold text-[#080808]">
                        {currentStory.persona}
                      </p>
                      <p className="font-mono-tech text-[11px] text-[#4A4A4A]">
                        {currentStory.context}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openProductModal(currentStory.productId, 0)}
                      className="px-3.5 py-2 bg-[#080808] hover:bg-[#E31E24] text-white font-mono-tech text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Inspect {currentStory.productUsed.replace('boAt ', '')}
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Controls */}
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  {SAMPLE_COMMUNITY_STORIES.map((story, idx) => (
                    <button
                      key={story.id}
                      type="button"
                      onClick={() => setStoryIdx(idx)}
                      aria-label={`View scenario ${idx + 1}: ${story.city}`}
                      className={`h-2 transition-all cursor-pointer ${
                        idx === storyIdx ? 'w-7 bg-[#E31E24]' : 'w-2 bg-black/20 hover:bg-black/40'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous listener scenario"
                    className="p-2 border border-black/15 hover:border-[#080808] text-[#080808] cursor-pointer active:scale-95 transition-transform"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next listener scenario"
                    className="p-2 border border-black/15 hover:border-[#080808] text-[#080808] cursor-pointer active:scale-95 transition-transform"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* 3 Verified Hardware Trust Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-white border border-black/8 p-4 space-y-1.5">
                <Zap className="w-4 h-4 text-[#E31E24]" aria-hidden="true" />
                <h3 className="font-heading text-sm font-bold">ASAP™ Fast Top-Up</h3>
                <p className="text-xs text-[#4A4A4A]">Short plug-ins deliver hours of transit runtime.</p>
              </div>
              <div className="bg-white border border-black/8 p-4 space-y-1.5">
                <Radio className="w-4 h-4 text-[#E31E24]" aria-hidden="true" />
                <h3 className="font-heading text-sm font-bold">Verified Specs Only</h3>
                <p className="text-xs text-[#4A4A4A]">All 11 model cards match official hardware data.</p>
              </div>
              <div className="bg-white border border-black/8 p-4 space-y-1.5">
                <ShieldCheck className="w-4 h-4 text-[#E31E24]" aria-hidden="true" />
                <h3 className="font-heading text-sm font-bold">1-Year Brand Warranty</h3>
                <p className="text-xs text-[#4A4A4A]">Pan-India warranty support info per product.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
