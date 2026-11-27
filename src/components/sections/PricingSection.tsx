import React, { useMemo, useRef, useState } from 'react';
import { Check, Plus, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import {
  BOAT_CATALOG,
  getVariantImage,
  type ProductCategory,
} from '../../data/catalog';
import { filterProductsByCategory, formatINR } from '../../utils/audioLogic';
import { useStore } from '../../context/StoreContext';
import { useSectionScrollChoreography } from '../../lib/scrollChoreography';
import { MaskedWords } from '../ui/AnimatedHeadline';

const FILTER_OPTIONS: Array<ProductCategory | 'All'> = [
  'All',
  'Airdopes',
  'Rockerz Headphones',
  'Stone Speakers',
  'Smart Wearables',
];

export const PricingSection: React.FC = () => {
  const { addToBag, toggleCompare, compareIds, setCompareOpen, openProductModal } = useStore();
  const sectionRef = useRef<HTMLElement>(null);
  useSectionScrollChoreography(sectionRef);
  const [filter, setFilter] = useState<ProductCategory | 'All'>('All');
  const [chosenVariantIdx, setChosenVariantIdx] = useState<Record<string, number>>({});

  const items = useMemo(
    () => filterProductsByCategory(BOAT_CATALOG, filter),
    [filter]
  );

  return (
    <section
      id="pricing"
      ref={sectionRef}
      className="scroll-mt-16 bg-white text-[#080808] py-20 lg:py-26 border-t border-black/10"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Compact Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-7 border-b border-black/10">
          <div className="space-y-2.5">
            <span
              data-gsap="eyebrow"
              className="inline-block font-mono-tech text-xs uppercase tracking-[0.22em] text-[#E31E24] font-bold"
            >
              07 // COMPACT PRICING &amp; COMPARISON SHEET
            </span>
            <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight leading-[1.03]">
              <MaskedWords text="Direct INR Lineup. Select & Compare." accentIndices={[3, 5]} />
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#080808] text-white font-mono-tech text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#E31E24]" aria-hidden="true" />
                Compare Selected ({compareIds.length}/3)
              </button>
            )}
            <span className="font-mono-tech text-[11px] text-[#4A4A4A]">
              Illustrative INR pricing • Demo bag saved locally
            </span>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto py-4 border-b border-black/10">
          {FILTER_OPTIONS.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`shrink-0 px-4 py-2 font-mono-tech text-xs uppercase tracking-wider border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#080808] border-[#080808] text-white font-bold'
                    : 'bg-[#F5F5F5] border-black/10 text-[#4A4A4A] hover:text-[#080808]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Studio Comparison Rows */}
        <div className="divide-y divide-black/10 bg-[#F5F5F5]/60 border-x border-b border-black/10">
          {items.map((product) => {
            const activeIdx = chosenVariantIdx[product.id] ?? 0;
            const activeVariant = product.variants[activeIdx] ?? product.variants[0];
            const activeImg = getVariantImage(product, activeVariant.name);
            const isCompared = compareIds.includes(product.id);
            const savings = Math.max(0, product.mrpINR - product.priceINR);

            return (
              <div
                key={product.id}
                className="group relative p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 items-center gap-4 lg:gap-6 hover:bg-[#F5F5F5] transition-colors"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 bottom-0 w-[3px] bg-[#E31E24] scale-y-0 group-hover:scale-y-100 origin-center transition-transform duration-200"
                />
                {/* Cutout + Title */}
                <div className="lg:col-span-5 flex items-center gap-4">
                  <button
                    type="button"
                    data-cursor="view"
                    onClick={() => openProductModal(product.id, activeIdx)}
                    aria-label={`Inspect ${product.name}`}
                    className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 flex items-center justify-center p-1 cursor-pointer bg-white border border-black/8 overflow-hidden"
                  >
                    <img
                      src={activeImg}
                      alt={`${product.name} in ${activeVariant.name}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.16)] transition-transform duration-300 hover:scale-105"
                    />
                  </button>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#E31E24] font-bold">
                        {product.category}
                      </span>
                      <span className="font-mono-tech text-[10px] text-[#4A4A4A]">
                        • {product.highlightMetric} {product.highlightLabel}
                      </span>
                    </div>
                    <h3 className="font-heading text-lg sm:text-xl font-bold text-[#080808]">
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#4A4A4A] line-clamp-1">{product.tagline}</p>
                  </div>
                </div>

                {/* Key Spec + Live Variant Selector */}
                <div className="lg:col-span-3 flex flex-col gap-2">
                  <p className="font-mono-tech text-[11px] text-[#080808]">
                    {product.keyFeatures.slice(0, 2).join(' · ')}
                  </p>
                  <div className="flex items-center gap-2">
                    {product.variants.map((v, idx) => (
                      <button
                        key={v.name}
                        type="button"
                        onClick={() =>
                          setChosenVariantIdx((prev) => ({ ...prev, [product.id]: idx }))
                        }
                        aria-label={`Choose ${v.name} variant for ${product.name}`}
                        className={`w-5 h-5 rounded-full border-2 transition-transform cursor-pointer ${
                          activeIdx === idx ? 'border-[#E31E24] scale-115' : 'border-black/20'
                        }`}
                        style={{ backgroundColor: v.hex }}
                      />
                    ))}
                    <span className="font-mono-tech text-[10px] text-[#4A4A4A] ml-1">
                      {activeVariant.name}
                    </span>
                  </div>
                </div>

                {/* INR Price + Savings */}
                <div className="lg:col-span-2 flex lg:flex-col items-baseline lg:items-end justify-between gap-1">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-tech text-xl font-bold text-[#080808]">
                      {formatINR(product.priceINR)}
                    </span>
                    <span className="font-mono-tech text-xs text-[#4A4A4A] line-through">
                      {formatINR(product.mrpINR)}
                    </span>
                  </div>
                  <span className="font-mono-tech text-[10px] font-bold uppercase text-[#15803D]">
                    Save {formatINR(savings)}
                  </span>
                </div>

                {/* Actions */}
                <div className="lg:col-span-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => addToBag(product.id, activeIdx, true)}
                    className="flex-1 lg:flex-initial py-2.5 px-4 bg-[#E31E24] hover:bg-[#B81419] text-white font-mono-tech text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                    Add
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleCompare(product.id)}
                    aria-label={
                      isCompared
                        ? `Remove ${product.name} from compare`
                        : `Compare ${product.name}`
                    }
                    className={`py-2.5 px-3 border font-mono-tech text-[11px] uppercase tracking-wider inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      isCompared
                        ? 'bg-[#080808] text-white border-[#080808] font-bold'
                        : 'bg-white text-[#080808] border-black/20 hover:border-[#080808]'
                    }`}
                  >
                    {isCompared ? (
                      <Check className="w-3.5 h-3.5 text-[#E31E24]" aria-hidden="true" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">{isCompared ? 'Compared' : 'Compare'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
