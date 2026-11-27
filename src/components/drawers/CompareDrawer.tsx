import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ShoppingBag, Trash2, X } from 'lucide-react';
import { BOAT_CATALOG } from '../../data/catalog';
import { formatINR } from '../../utils/audioLogic';
import { useStore } from '../../context/StoreContext';

export const CompareDrawer: React.FC = () => {
  const {
    compareIds,
    isCompareOpen,
    setCompareOpen,
    removeFromCompare,
    clearCompare,
    addToBag,
  } = useStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCompareOpen) setCompareOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isCompareOpen, setCompareOpen]);

  const comparedProducts = compareIds
    .map((id) => BOAT_CATALOG.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const specLabels = Array.from(
    new Set(comparedProducts.flatMap((p) => p.specs.map((s) => s.label)))
  );

  return (
    <AnimatePresence>
      {isCompareOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Product specification comparison"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCompareOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-xs cursor-pointer"
          />

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="relative z-10 w-full max-w-5xl max-h-[90vh] bg-[#080808] text-white border border-white/15 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between gap-4">
              <div>
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#E31E24]">
                  SIDE-BY-SIDE MATRIX (MAX 3)
                </span>
                <h2 className="font-heading text-xl font-bold">Compare boAt Hardware</h2>
              </div>

              <div className="flex items-center gap-2">
                {comparedProducts.length > 0 && (
                  <button
                    type="button"
                    onClick={clearCompare}
                    className="px-3 py-1.5 border border-white/15 hover:border-[#E31E24] font-mono-tech text-[11px] uppercase text-[#A1A1AA] hover:text-white cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setCompareOpen(false)}
                  aria-label="Close comparison matrix"
                  className="p-2 border border-white/15 hover:border-white text-[#A1A1AA] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto p-5">
              {comparedProducts.length === 0 ? (
                <div className="text-center py-14 space-y-3">
                  <p className="font-mono-tech text-xs uppercase text-[#A1A1AA]">
                    No products selected for comparison
                  </p>
                  <p className="text-sm text-[#A1A1AA]">
                    Select &ldquo;Compare&rdquo; on up to 3 devices in Product Universe, Frequency Matchmaker, or Pricing.
                  </p>
                </div>
              ) : (
                <div className="min-w-[540px]">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-white/15">
                        <th className="w-44 py-4 pr-4 font-mono-tech text-[11px] uppercase tracking-wider text-[#A1A1AA] align-bottom">
                          Specification
                        </th>
                        {comparedProducts.map((product) => (
                          <th key={product.id} className="p-3 align-top border-l border-white/10">
                            <div className="space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono-tech text-[10px] text-[#E31E24] uppercase">
                                  {product.category}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeFromCompare(product.id)}
                                  aria-label={`Remove ${product.name} from compare`}
                                  className="text-[#A1A1AA] hover:text-[#E31E24] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-24 h-24 object-contain bg-[#101010] border border-white/10 p-2"
                              />
                              <p className="font-heading text-base font-bold text-white">
                                {product.name}
                              </p>
                              <button
                                type="button"
                                onClick={() => addToBag(product, 0, true)}
                                className="w-full py-2 px-3 bg-[#E31E24] hover:bg-[#B81419] text-white font-mono-tech text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <ShoppingBag className="w-3 h-3" aria-hidden="true" />
                                Add ({formatINR(product.priceINR)})
                              </button>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-white/10">
                        <td className="py-3.5 pr-4 font-mono-tech text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                          Price / MRP
                        </td>
                        {comparedProducts.map((product) => (
                          <td
                            key={product.id}
                            className="p-3.5 border-l border-white/10 text-xs text-white font-semibold"
                          >
                            {formatINR(product.priceINR)} (MRP {formatINR(product.mrpINR)})
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-white/10">
                        <td className="py-3.5 pr-4 font-mono-tech text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                          Headline Metric
                        </td>
                        {comparedProducts.map((product) => (
                          <td
                            key={product.id}
                            className="p-3.5 border-l border-white/10 text-xs text-white/90"
                          >
                            {product.highlightMetric} · {product.highlightLabel}
                          </td>
                        ))}
                      </tr>
                      {specLabels.map((label) => (
                        <tr key={label} className="border-b border-white/10">
                          <td className="py-3.5 pr-4 font-mono-tech text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                            {label}
                          </td>
                          {comparedProducts.map((product) => {
                            const found = product.specs.find((s) => s.label === label);
                            return (
                              <td
                                key={product.id}
                                className="p-3.5 border-l border-white/10 text-xs text-white/85 leading-relaxed"
                              >
                                {found ? found.value : '—'}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
