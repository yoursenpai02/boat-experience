import React, { useMemo, useRef, useState } from 'react';
import { Check, Compass, Plus, RotateCcw, ShoppingBag, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BOAT_CATALOG,
  type FinderBudget,
  type FinderPurpose,
  type ProductCategory,
} from '../../data/catalog';
import { formatINR, getBudgetLabel, recommendProducts } from '../../utils/audioLogic';
import { useStore } from '../../context/StoreContext';
import { useSectionScrollChoreography } from '../../lib/scrollChoreography';
import { MaskedWords } from '../ui/AnimatedHeadline';

const PURPOSES: Array<{ id: FinderPurpose; label: string; hint: string }> = [
  { id: 'Music', label: 'Deep Music', hint: 'Cinema & Bass-First' },
  { id: 'Gaming', label: 'Mobile Gaming', hint: '~50ms BEAST™ Sync' },
  { id: 'Fitness', label: 'Gym & Running', hint: 'Sweat & Workout Fit' },
  { id: 'Travel', label: 'Daily Commute', hint: 'Hybrid ANC & Stamina' },
  { id: 'Everyday', label: 'Calls & Daily', hint: 'Work, Study & Watch' },
];

const CATEGORIES: Array<ProductCategory | 'All'> = [
  'All',
  'Airdopes',
  'Rockerz Headphones',
  'Stone Speakers',
  'Smart Wearables',
];

const BUDGETS: Array<{ id: FinderBudget; label: string; sub: string }> = [
  { id: 'under-1500', label: 'Under ₹1,500', sub: 'High-value essentials' },
  { id: '1500-2500', label: '₹1,500 – ₹2,500', sub: 'ANC & flagship sweet spot' },
  { id: 'above-2500', label: 'Above ₹2,500', sub: 'High-wattage projection' },
];

export const FrequencyFinderSection: React.FC = () => {
  const { addToBag, openProductModal, toggleCompare, compareIds } = useStore();
  const sectionRef = useRef<HTMLElement>(null);
  useSectionScrollChoreography(sectionRef);
  const [purpose, setPurpose] = useState<FinderPurpose>('Music');
  const [category, setCategory] = useState<ProductCategory | 'All'>('All');
  const [budget, setBudget] = useState<FinderBudget>('1500-2500');

  const recommendations = useMemo(
    () => recommendProducts(BOAT_CATALOG, purpose, budget, category),
    [purpose, category, budget]
  );

  const resetFinder = () => {
    setPurpose('Music');
    setCategory('All');
    setBudget('1500-2500');
  };

  return (
    <section
      id="finder"
      ref={sectionRef}
      className="relative bg-[#080808] text-white py-20 lg:py-28 scroll-mt-16 border-t border-white/10"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
          <div>
            <p
              data-gsap="eyebrow"
              className="font-mono-tech text-xs tracking-[0.22em] text-[#E31E24] uppercase mb-3 flex items-center gap-2"
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>05 // FREQUENCY MATCHMAKER</span>
            </p>
            <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight leading-[1.03]">
              <MaskedWords text="Three inputs. Your exact boAt fit." accentIndices={[2, 3, 4, 5]} />
            </h2>
          </div>

          <button
            type="button"
            onClick={resetFinder}
            className="self-start lg:self-auto inline-flex items-center gap-2 px-4 py-2 border border-white/20 hover:border-white font-mono-tech text-xs uppercase tracking-wider text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Filters
          </button>
        </div>

        {/* 3-Criteria Control Panel */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Criterion 1: Purpose */}
          <div className="lg:col-span-5 bg-[#101010] border border-white/10 p-5 space-y-3">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#E31E24] font-bold">
              Step 01 // Primary Purpose
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PURPOSES.map((p) => {
                const active = purpose === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPurpose(p.id)}
                    className={`p-3 text-left border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E31E24] border-[#E31E24] text-white'
                        : 'bg-[#080808] border-white/12 text-[#A1A1AA] hover:text-white hover:border-white/30'
                    }`}
                  >
                    <p className="font-heading text-sm font-bold">{p.label}</p>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        active ? 'text-white/90' : 'text-[#A1A1AA]'
                      }`}
                    >
                      {p.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Criterion 2: Form Factor */}
          <div className="lg:col-span-4 bg-[#101010] border border-white/10 p-5 space-y-3">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#E31E24] font-bold">
              Step 02 // Preferred Category
            </span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3.5 py-2 font-mono-tech text-xs uppercase tracking-wider border transition-colors cursor-pointer ${
                      active
                        ? 'bg-white border-white text-[#080808] font-bold'
                        : 'bg-[#080808] border-white/12 text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Criterion 3: INR Budget */}
          <div className="lg:col-span-3 bg-[#101010] border border-white/10 p-5 space-y-3">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#E31E24] font-bold">
              Step 03 // INR Budget
            </span>
            <div className="space-y-2">
              {BUDGETS.map((b) => {
                const active = budget === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBudget(b.id)}
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between border transition-colors cursor-pointer text-left ${
                      active
                        ? 'bg-[#E31E24]/15 border-[#E31E24] text-white'
                        : 'bg-[#080808] border-white/12 text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    <span className="font-mono-tech text-xs font-bold">{b.label}</span>
                    <span className="text-[10px] text-[#A1A1AA]">{b.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Matched Output Bar */}
        <div className="mt-8 flex items-center justify-between flex-wrap gap-2 text-xs font-mono-tech text-[#A1A1AA]">
          <span className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#E31E24]" aria-hidden="true" />
            Ranked top matches for <strong className="text-white">{purpose}</strong> ·{' '}
            <strong className="text-white">{category}</strong> ·{' '}
            <strong className="text-white">{getBudgetLabel(budget)}</strong>
          </span>
        </div>

        {/* Recommendation Cards */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {recommendations.map((rec, idx) => {
              const { product, reason, matchScore, exactBudgetMatch } = rec;
              const isCompared = compareIds.includes(product.id);
              return (
                <motion.article
                  layout
                  key={`${product.id}-${purpose}-${category}-${budget}`}
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.28, delay: idx * 0.04 }}
                  className={`group bg-[#101010] border p-6 flex flex-col justify-between gap-5 ${
                    idx === 0 ? 'border-[#E31E24]' : 'border-white/10'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono-tech text-[10px] uppercase tracking-wider px-2.5 py-1 font-bold ${
                          idx === 0
                            ? 'bg-[#E31E24] text-white'
                            : 'bg-white/10 text-[#A1A1AA]'
                        }`}
                      >
                        {idx === 0 ? 'Top Match' : `Match #${idx + 1}`} · {matchScore}% Fit
                      </span>
                      <span
                        className={`font-mono-tech text-[10px] uppercase ${
                          exactBudgetMatch ? 'text-emerald-400' : 'text-[#A1A1AA]'
                        }`}
                      >
                        {exactBudgetMatch ? 'In Budget' : 'Closest Tier'}
                      </span>
                    </div>

                    {/* Product Stage */}
                    <button
                      type="button"
                      data-cursor="view"
                      onClick={() => openProductModal(product, 0)}
                      aria-label={`Inspect ${product.name}`}
                      className="w-full h-44 flex items-center justify-center bg-gradient-to-b from-[#181818] to-[#080808] p-4 border border-white/5 overflow-hidden cursor-pointer"
                    >
                      <img
                        src={product.image}
                        alt={product.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className="max-h-36 w-auto object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.75)] transition-transform duration-300 group-hover:scale-105"
                      />
                    </button>

                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-heading text-xl font-bold text-white">{product.name}</h3>
                        <span className="font-mono-tech text-lg font-bold text-[#E31E24]">
                          {formatINR(product.priceINR)}
                        </span>
                      </div>
                      <p className="font-mono-tech text-[11px] text-[#A1A1AA] mt-0.5">
                        {product.highlightMetric} · {product.highlightLabel}
                      </p>
                      <p className="text-xs text-white/85 mt-3 leading-relaxed border-l-2 border-[#E31E24] pl-3">
                        {reason}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-2 pt-3 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => openProductModal(product, 0)}
                      className="btn-secondary-sweep col-span-5 py-2.5 border border-white/20 hover:border-white text-white font-mono-tech text-[11px] uppercase tracking-wider cursor-pointer transition-colors"
                    >
                      Inspect
                    </button>
                    <button
                      type="button"
                      onClick={() => addToBag(product, 0, true)}
                      className="col-span-5 py-2.5 bg-[#E31E24] hover:bg-[#B81419] text-white font-mono-tech text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1 cursor-pointer transition-colors active:scale-95"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCompare(product.id)}
                      aria-label={isCompared ? `Remove ${product.name} from compare` : `Compare ${product.name}`}
                      className={`col-span-2 flex items-center justify-center border cursor-pointer transition-colors active:scale-95 ${
                        isCompared
                          ? 'bg-white border-white text-[#080808]'
                          : 'border-white/20 text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      {isCompared ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
