import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { BOAT_CATALOG, MEDIA_ASSETS } from '../../data/catalog';
import { useStore } from '../../context/StoreContext';
import { useSectionScrollChoreography } from '../../lib/scrollChoreography';
import { MaskedWords } from '../ui/AnimatedHeadline';

interface StoryChapter {
  index: string;
  modelId: string;
  modelName: string;
  headline: string;
  metric: string;
  metricLabel: string;
  description: string;
  image: string;
  imageAlt: string;
  specs: string[];
}

const STORY_CHAPTERS: StoryChapter[] = [
  {
    index: '01',
    modelId: 'rockerz-551anc',
    modelName: 'boAt Rockerz 551ANC',
    headline: 'SIGNATURE BASS ARCHITECTURE',
    metric: '40mm',
    metricLabel: 'Dynamic Drivers',
    description:
      'Custom-tuned 40mm dynamic acoustic chambers paired with Dual EQ switching let you move effortlessly between punchy boAt Signature Sound and studio-balanced detail.',
    image: MEDIA_ASSETS.storyRockerz,
    imageAlt: 'Studio concept campaign visual of wireless ANC headphones',
    specs: ['40mm dynamic transducers', 'Dual EQ: Signature & Balanced', 'Ambient transparency mode'],
  },
  {
    index: '02',
    modelId: 'rockerz-551anc',
    modelName: 'boAt Rockerz 551ANC & Nirvana Ion ANC',
    headline: 'SILENCE THE CITY NOISE FLOOR',
    metric: '35dB',
    metricLabel: 'Hybrid ANC Isolation',
    description:
      'Feed-forward and feedback microphones analyze low-frequency train, flight, and traffic rumble in real time—carving out a quiet acoustic stage wherever you commute.',
    image: MEDIA_ASSETS.heroCampaign,
    imageAlt: 'Studio concept campaign visual of noise cancelling headphones in crimson rim lighting',
    specs: [
      '35dB Hybrid ANC on Rockerz 551ANC',
      '32dB Hybrid ANC on Nirvana Ion ANC',
      'Quad ENx voice isolation mics',
    ],
  },
  {
    index: '03',
    modelId: 'nirvana-ion-anc',
    modelName: 'boAt Nirvana Ion ANC',
    headline: 'ENDURANCE THAT OUTLASTS THE WEEK',
    metric: '120H',
    metricLabel: 'Total Playback',
    description:
      'Pair Nirvana Ion ANC’s 120-hour combined case battery with ASAP Charge rapid power delivery—10 minutes on USB Type-C restores up to 10 hours on Rockerz 551ANC.',
    image: MEDIA_ASSETS.storyAirdopes,
    imageAlt: 'Studio concept campaign visual of true wireless earbuds beside charging case',
    specs: [
      '120H combined playback (Nirvana Ion ANC)',
      '100H over-ear battery (Rockerz 551ANC)',
      'ASAP Charge via USB Type-C',
    ],
  },
  {
    index: '04',
    modelId: 'airdopes-311-pro',
    modelName: 'boAt Airdopes 311 Pro',
    headline: 'INSTANT WIRELESS LOCK',
    metric: '50ms',
    metricLabel: 'BEAST Low Latency',
    description:
      'Bluetooth v5.3 pairs cleanly with BEAST Mode to keep competitive mobile gaming audio synchronized down to ~50ms, backed by IPX7 durability across the Stone speaker series.',
    image: MEDIA_ASSETS.storyStone,
    imageAlt: 'Studio concept campaign visual of waterproof audio hardware with water droplets',
    specs: [
      '~50ms BEAST Mode sync (Airdopes 311 Pro)',
      'Bluetooth v5.3 Instant Wake & Pair',
      'IPX4 earbuds to IPX7 Stone protection',
    ],
  },
];

export const ProductStorySection: React.FC = () => {
  const { openProductModal } = useStore();
  const containerRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useSectionScrollChoreography(containerRef);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const imageScale = useTransform(scrollYProgress, [0.05, 0.5, 0.95], [0.94, 1.04, 0.98]);
  const ringScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.85, 1.15, 0.92]);
  const bgShift = useTransform(scrollYProgress, [0, 1], ['-4%', '4%']);

  const currentChapter = STORY_CHAPTERS[activeIndex] ?? STORY_CHAPTERS[0];

  return (
    <section
      id="technology"
      ref={containerRef}
      className="relative w-full bg-[#101010] border-t border-white/10 py-18 md:py-24"
    >
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        {/* Section Intro */}
        <div className="mb-12 md:mb-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8">
            <div>
              <p
                data-gsap="eyebrow"
                className="font-mono-tech text-xs text-[#E31E24] tracking-widest uppercase mb-3"
              >
                Acoustic Engineering Story
              </p>
              <h2 className="font-display text-4xl sm:text-5xl md:text-6xl uppercase leading-[0.94] text-white [text-wrap:balance]">
                <MaskedWords text="EVERY FREQUENCY. CALIBRATED." outlineIndices={[2]} />
              </h2>
            </div>
            <p
              data-gsap="line"
              className="max-w-md text-sm md:text-base text-[#A1A1AA] leading-relaxed"
            >
              Scroll through four hardware breakthroughs anchored directly to verified boAt product
              specifications—from 40mm dynamic drivers to 120-hour battery architecture.
            </p>
          </div>
          <div data-gsap="hairline" className="h-[1px] w-full bg-white/10" />
        </div>

        {/* Sticky Storytelling Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Sticky Hardware Stage */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="relative overflow-hidden border border-white/10 bg-[#080808] p-6 sm:p-8">
              <motion.svg
                aria-hidden="true"
                style={{ scale: ringScale }}
                viewBox="0 0 500 500"
                fill="none"
                className="pointer-events-none absolute inset-0 m-auto h-full w-full opacity-50"
              >
                <circle cx="250" cy="250" r="145" stroke="#E31E24" strokeOpacity="0.4" />
                <circle
                  cx="250"
                  cy="250"
                  r="200"
                  stroke="#FFFFFF"
                  strokeOpacity="0.12"
                  strokeDasharray="6 8"
                />
              </motion.svg>

              <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                <span className="font-mono-tech text-xs text-[#A1A1AA]">
                  Chapter {currentChapter.index} / 04 · Concept Visual
                </span>
                <span className="font-mono-tech text-xs text-white">
                  {currentChapter.modelName}
                </span>
              </div>

              <motion.div
                style={{ scale: imageScale, y: bgShift }}
                className="relative z-10 aspect-[4/3] w-full overflow-hidden bg-[#080808]"
              >
                <img
                  key={currentChapter.image + currentChapter.index}
                  src={currentChapter.image}
                  alt={currentChapter.imageAlt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-opacity duration-300"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-transparent opacity-70"
                />
              </motion.div>

              <div className="relative z-10 mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">
                <div>
                  <div className="font-display text-5xl sm:text-6xl leading-none text-white">
                    {currentChapter.metric}
                  </div>
                  <div className="mt-1 font-mono-tech text-xs text-[#E31E24] uppercase tracking-wider">
                    {currentChapter.metricLabel}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const exists = BOAT_CATALOG.some((p) => p.id === currentChapter.modelId);
                    if (exists) openProductModal(currentChapter.modelId);
                  }}
                  className="h-11 border border-white/20 px-5 text-xs font-semibold uppercase tracking-wider text-white hover:border-[#E31E24] hover:bg-[#E31E24] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Inspect Model Specs
                </button>
              </div>
            </div>
          </div>

          {/* Sequential Story Chapters */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            {STORY_CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeIndex;
              return (
                <motion.article
                  key={chapter.index}
                  onViewportEnter={() => setActiveIndex(idx)}
                  viewport={{ amount: 0.55 }}
                  className={`border p-6 sm:p-8 transition-colors duration-300 ${
                    isActive
                      ? 'border-[#E31E24] bg-[#181818]'
                      : 'border-white/10 bg-[#080808]/75 hover:border-white/25'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="w-full text-left cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-4 mb-3">
                      <span className="font-mono-tech text-xs text-[#E31E24] font-semibold">
                        {chapter.index}. {chapter.modelName}
                      </span>
                      <span className="font-mono-tech text-sm font-semibold text-white">
                        {chapter.metric}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl uppercase tracking-wide text-white mb-2.5">
                      {chapter.headline}
                    </h3>

                    <p className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed mb-5">
                      {chapter.description}
                    </p>

                    <div className="flex flex-col gap-2 border-t border-white/10 pt-4">
                      {chapter.specs.map((spec) => (
                        <div
                          key={spec}
                          className="flex items-center gap-3 font-mono-tech text-xs text-white/90"
                        >
                          <span aria-hidden="true" className="h-[2px] w-3 bg-[#E31E24] shrink-0" />
                          <span>{spec}</span>
                        </div>
                      ))}
                    </div>
                  </button>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
