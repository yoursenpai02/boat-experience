import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ExternalLink, Plus, ShoppingBag, X } from 'lucide-react';
import { getVariantImage } from '../../data/catalog';
import { formatINR } from '../../utils/audioLogic';
import { useStore } from '../../context/StoreContext';

export const ProductModal: React.FC = () => {
  const {
    modalState,
    closeProductModal,
    addToBag,
    toggleCompare,
    compareIds,
  } = useStore();
  const { product, variantIdx } = modalState;
  const [selectedIdx, setSelectedIdx] = useState(variantIdx);

  useEffect(() => {
    setSelectedIdx(variantIdx);
  }, [product, variantIdx]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && product) closeProductModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, closeProductModal]);

  const activeVariant = product ? product.variants[selectedIdx] ?? product.variants[0] : null;
  const activeImg = product && activeVariant ? getVariantImage(product, activeVariant.name) : '';
  const isCompared = product ? compareIds.includes(product.id) : false;
  const savings = product ? Math.max(0, product.mrpINR - product.priceINR) : 0;

  return (
    <AnimatePresence>
      {product && activeVariant && (
        <div
          key={product.id}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} specifications`}
        >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeProductModal}
          className="fixed inset-0 bg-black/85 backdrop-blur-xs cursor-pointer"
        />

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.98 }}
          className="relative z-10 w-full max-w-4xl max-h-[92vh] bg-[#080808] text-white border border-white/15 overflow-y-auto grid grid-cols-1 lg:grid-cols-12"
        >
          <button
            type="button"
            onClick={closeProductModal}
            aria-label="Close product details"
            className="absolute top-4 right-4 z-20 p-2 bg-[#101010] border border-white/15 hover:border-white text-[#A1A1AA] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Left Visual Stage */}
          <div className="lg:col-span-5 bg-gradient-to-b from-[#181818] to-[#080808] p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10">
            <div>
              <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#E31E24] font-bold">
                {product.category}
              </span>
              <p className="font-mono-tech text-xs text-[#A1A1AA] mt-1">
                {product.highlightMetric} · {product.highlightLabel}
              </p>
            </div>

            <div className="my-6 h-60 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeVariant.name}
                  src={activeImg}
                  alt={`${product.name} in ${activeVariant.name}`}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.22 }}
                  className="max-h-56 w-auto object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.85)]"
                />
              </AnimatePresence>
            </div>

            {/* Colorway Picker */}
            <div className="space-y-2">
              <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                Colorway: <strong className="text-white">{activeVariant.name}</strong>
              </span>
              <div className="flex items-center gap-2.5">
                {product.variants.map((v, idx) => (
                  <button
                    key={v.name}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    aria-label={`Select ${v.name}`}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                      selectedIdx === idx ? 'border-[#E31E24] scale-115' : 'border-white/25'
                    }`}
                    style={{ backgroundColor: v.hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Spec Sheet */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold pr-8">
                  {product.name}
                </h2>
                <p className="text-sm text-[#A1A1AA] mt-1">{product.tagline}</p>
              </div>

              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-mono-tech text-2xl font-bold text-white">
                  {formatINR(product.priceINR)}
                </span>
                <span className="font-mono-tech text-xs text-[#A1A1AA] line-through">
                  MRP {formatINR(product.mrpINR)}
                </span>
                <span className="font-mono-tech text-xs font-bold text-emerald-400">
                  Save {formatINR(savings)}
                </span>
              </div>

              <p className="text-sm text-white/85 leading-relaxed">{product.summary}</p>

              {/* Spec Table */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
                {product.specs.map((row) => (
                  <div key={row.label} className="bg-[#101010] border border-white/8 p-3">
                    <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                      {row.label}
                    </p>
                    <p className="text-xs font-semibold text-white mt-0.5">{row.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    addToBag(product, selectedIdx, true);
                    closeProductModal();
                  }}
                  className="flex-1 py-3 px-5 bg-[#E31E24] hover:bg-[#B81419] text-white font-mono-tech text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  Add to Bag ({formatINR(product.priceINR)})
                </button>

                <button
                  type="button"
                  onClick={() => toggleCompare(product.id)}
                  className={`py-3 px-4 border font-mono-tech text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    isCompared
                      ? 'bg-white text-[#080808] border-white font-bold'
                      : 'border-white/25 text-white hover:border-white'
                  }`}
                >
                  {isCompared ? (
                    <Check className="w-3.5 h-3.5 text-[#E31E24]" aria-hidden="true" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{isCompared ? 'Compared' : 'Compare'}</span>
                </button>
              </div>

              <a
                href={product.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-[#A1A1AA] hover:text-white transition-colors"
              >
                <span>View verified reference on boat-lifestyle.com</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
