import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Check, Plus, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  type BoatProduct,
  BOAT_CATALOG,
  getVariantImage,
  type ProductCategory,
} from '../../data/catalog';
import { filterProductsByCategory, formatINR } from '../../utils/audioLogic';
import { useStore } from '../../context/StoreContext';
import { useSectionScrollChoreography } from '../../lib/scrollChoreography';
import { MaskedWords } from '../ui/AnimatedHeadline';
import { MagneticWrap } from '../ui/MagneticWrap';

const CATEGORIES: Array<ProductCategory | 'All'> = [
  'All',
  'Airdopes',
  'Rockerz Headphones',
  'Stone Speakers',
  'Smart Wearables',
];

interface ProductCardProps {
  product: BoatProduct;
  featured: boolean;
}

const ProductEditorialCard: React.FC<ProductCardProps> = ({ product, featured }) => {
  const { addToBag, openProductModal, toggleCompare, compareIds } = useStore();
  const [variantIdx, setVariantIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 50, sy: 50 });

  const activeVariant = product.variants[variantIdx] ?? product.variants[0];
  const activeImg = getVariantImage(product, activeVariant.name);
  const isCompared = compareIds.includes(product.id);
  const discountPct = Math.round(((product.mrpINR - product.priceINR) / product.mrpINR) * 100);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -y * 5.5,
      ry: x * 5.5,
      sx: Math.round((x + 0.5) * 100),
      sy: Math.round((y + 0.5) * 100),
    });
  };

  const handleAdd = () => {
    addToBag(product, variantIdx, false);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, sx: 50, sy: 50 })}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className={`group relative flex flex-col justify-between border border-white/10 bg-[#101010] hover:border-white/25 overflow-hidden ${
        featured ? 'lg:col-span-2 lg:row-span-2' : 'col-span-1'
      }`}
    >
      {/* Animated Crimson Hover Accent Line */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-[#E31E24] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 z-20"
      />

      {/* Borderless Transparent Cutout Studio Pedestal */}
      <div
        className={`relative w-full overflow-hidden bg-gradient-to-b from-[#161618] to-[#101010] flex items-center justify-center p-6 ${
          featured ? 'aspect-[16/10] lg:aspect-auto lg:min-h-[340px] flex-1' : 'aspect-[4/3]'
        }`}
      >
        {/* Cursor-Responsive Dynamic Specular Highlight */}
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(240px circle at ${tilt.sx}% ${tilt.sy}%, rgba(227,30,36,0.18), transparent 72%)`,
          }}
          className="pointer-events-none absolute inset-0 opacity-65 group-hover:opacity-100 transition-opacity duration-300"
        />

        <button
          type="button"
          data-cursor="view"
          onClick={() => openProductModal(product, variantIdx)}
          aria-label={`Inspect ${product.name} in ${activeVariant.name}`}
          className="relative z-10 w-full h-full flex items-center justify-center overflow-hidden cursor-pointer"
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={`${product.id}-${activeVariant.name}`}
              src={activeImg}
              alt={`${product.name} in ${activeVariant.name}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              decoding="async"
              className={`object-contain drop-shadow-[0_22px_34px_rgba(0,0,0,0.85)] transition-transform duration-500 ease-out group-hover:scale-[1.06] ${
                featured ? 'max-h-[310px] w-[76%]' : 'max-h-[210px] w-[78%]'
              }`}
            />
          </AnimatePresence>
        </button>

        {/* Quiet Top Metric Line */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-5 py-3.5 font-mono-tech text-xs">
          <span className="text-white/80">{product.category}</span>
          <span className="text-[#E31E24] font-semibold">
            {product.highlightMetric} {product.highlightLabel}
          </span>
        </div>
      </div>

      {/* Product Copy & Controls */}
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3
              className={`font-display uppercase tracking-wide text-white leading-tight ${
                featured ? 'text-3xl sm:text-4xl' : 'text-2xl'
              }`}
            >
              {product.name}
            </h3>
            <p className="mt-1.5 text-sm text-[#A1A1AA] leading-relaxed">{product.tagline}</p>
          </div>
          <div className="text-right shrink-0">
            <div className="font-mono-tech text-lg sm:text-xl font-semibold text-white">
              {formatINR(product.priceINR)}
            </div>
            <div className="font-mono-tech text-xs text-[#A1A1AA] line-through">
              {formatINR(product.mrpINR)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 pt-3 font-mono-tech text-xs text-[#A1A1AA]">
          <span>{product.specs[0]?.value}</span>
          <span aria-hidden="true">·</span>
          <span>{product.specs[2]?.value}</span>
          <span aria-hidden="true">·</span>
          <span className="text-white">Save {discountPct}%</span>
        </div>

        {/* Real Variant Swatches + Compare + Specs + Add to Bag */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div
            className="flex items-center gap-2"
            role="group"
            aria-label={`Color options for ${product.name}`}
          >
            {product.variants.map((variant, idx) => {
              const selected = idx === variantIdx;
              return (
                <button
                  key={variant.name}
                  type="button"
                  onClick={() => setVariantIdx(idx)}
                  aria-label={`Select ${variant.name} finish for ${product.name}`}
                  aria-pressed={selected}
                  title={variant.name}
                  className={`h-6 w-6 rounded-full border transition-transform cursor-pointer ${
                    selected
                      ? 'border-[#E31E24] scale-110 ring-2 ring-[#E31E24]/40'
                      : 'border-white/30 hover:border-white'
                  }`}
                  style={{ backgroundColor: variant.hex }}
                />
              );
            })}
            <span className="font-mono-tech text-xs text-[#A1A1AA] ml-1">
              {activeVariant.name}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleCompare(product.id)}
              aria-label={
                isCompared
                  ? `Remove ${product.name} from comparison`
                  : `Add ${product.name} to comparison`
              }
              className={`inline-flex h-10 items-center gap-1 border px-3 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                isCompared
                  ? 'border-white bg-white text-[#080808]'
                  : 'border-white/20 text-white hover:border-white'
              }`}
            >
              {isCompared ? (
                <Check className="h-3.5 w-3.5 text-[#E31E24]" aria-hidden="true" />
              ) : (
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isCompared ? 'Compared' : 'Compare'}</span>
            </button>

            <button
              type="button"
              onClick={() => openProductModal(product, variantIdx)}
              aria-label={`View specifications for ${product.name}`}
              className="btn-secondary-sweep inline-flex h-10 items-center gap-1 border border-white/20 px-3 text-xs font-semibold uppercase tracking-wider text-white hover:border-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Specs</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <MagneticWrap strength={0.18}>
              <button
                type="button"
                onClick={handleAdd}
                aria-label={`Add ${product.name} in ${activeVariant.name} to bag`}
                className={`inline-flex h-10 items-center gap-2 px-4 text-xs font-semibold uppercase tracking-wider text-white transition-all duration-150 cursor-pointer whitespace-nowrap active:scale-95 ${
                  justAdded ? 'bg-[#181818] border border-[#E31E24]' : 'bg-[#E31E24] hover:bg-[#B81419]'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#E31E24]" aria-hidden="true" />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add to Bag</span>
                  </>
                )}
              </button>
            </MagneticWrap>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export const ProductUniverseSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const sectionRef = useRef<HTMLElement>(null);

  useSectionScrollChoreography(sectionRef);

  const filteredProducts = useMemo(
    () => filterProductsByCategory(BOAT_CATALOG, selectedCategory),
    [selectedCategory]
  );

  return (
    <section
      id="products"
      ref={sectionRef}
      className="relative w-full bg-[#080808] border-t border-white/10 py-18 md:py-24"
    >
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        {/* Header + Category Filter Tabs */}
        <div className="mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p
              data-gsap="eyebrow"
              className="font-mono-tech text-xs text-[#E31E24] uppercase tracking-widest mb-3"
            >
              Interactive Product Universe
            </p>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl uppercase leading-[0.94] text-white [text-wrap:balance]">
              <MaskedWords text="THE SOUND LINEUP." accentIndices={[2]} />
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter products by category"
            className="flex flex-wrap items-center gap-1.5 border border-white/10 bg-[#101010] p-1.5"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#E31E24] text-white'
                      : 'text-[#A1A1AA] hover:text-white hover:bg-[#181818]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Editorial Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product, index) => (
              <ProductEditorialCard
                key={product.id}
                product={product}
                featured={index === 0 && filteredProducts.length >= 3}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Honest Pricing & Visual Attribution Notice */}
        <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-white/10 pt-5 font-mono-tech text-xs text-[#A1A1AA]">
          <span>
            Indicative Indian market pricing shown in INR alongside verified boAt hardware specs.
          </span>
          <span>Model-specific transparent product cutouts shown per selected finish.</span>
        </div>
      </div>
    </section>
  );
};
