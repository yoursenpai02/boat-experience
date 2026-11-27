import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { BOAT_CATALOG, getVariantImage } from '../../data/catalog';
import { formatINR } from '../../utils/audioLogic';
import { useStore } from '../../context/StoreContext';

export const ShoppingBagDrawer: React.FC = () => {
  const {
    bag,
    bagCount,
    bagSubtotal,
    bagSavings,
    isBagOpen,
    setBagOpen,
    updateBagQty,
    removeFromBag,
    clearBag,
  } = useStore();
  const [checkoutDone, setCheckoutDone] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isBagOpen) setBagOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBagOpen, setBagOpen]);

  const handleClose = () => {
    setCheckoutDone(false);
    setBagOpen(false);
  };

  const handleCheckoutDemo = () => {
    setCheckoutDone(true);
    clearBag();
  };

  return (
    <AnimatePresence>
      {isBagOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs cursor-pointer"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="relative z-10 w-full max-w-md bg-[#080808] text-white border-l border-white/15 flex flex-col h-full"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-[#E31E24]" aria-hidden="true" />
                <div>
                  <h2 className="font-heading text-lg font-bold">Your Bag ({bagCount})</h2>
                  <p className="font-mono-tech text-[10px] text-[#A1A1AA] uppercase tracking-wider">
                    Saved Locally · Interactive Demo
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close shopping bag"
                className="p-2 border border-white/15 hover:border-white text-[#A1A1AA] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {checkoutDone ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="bg-[#101010] border border-[#E31E24] p-6 text-center space-y-3 mt-6"
                >
                  <motion.div
                    initial={{ scale: 0.5, rotate: -18 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                  >
                    <CheckCircle2 className="w-10 h-10 text-[#E31E24] mx-auto" aria-hidden="true" />
                  </motion.div>
                  <h3 className="font-heading text-xl font-bold">Demo Order Confirmed</h3>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">
                    This is a client-side showcase order simulation. No personal details were stored and no payment was processed.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-2 px-5 py-2.5 bg-[#E31E24] hover:bg-[#B81419] text-white font-mono-tech text-xs font-bold uppercase tracking-wider cursor-pointer active:scale-95 transition-transform"
                  >
                    Continue Exploring
                  </button>
                </motion.div>
              ) : bag.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="py-16 text-center space-y-3"
                >
                  <p className="font-mono-tech text-xs uppercase tracking-wider text-[#A1A1AA]">
                    Your bag is currently empty
                  </p>
                  <p className="text-xs text-[#A1A1AA] max-w-xs mx-auto">
                    Explore our 11 acoustic devices across the Product Universe, Frequency Matchmaker, or Pricing sheet to add items.
                  </p>
                </motion.div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {bag.map((item) => {
                    const product = BOAT_CATALOG.find((p) => p.id === item.productId);
                    if (!product) return null;
                    const imgSrc = getVariantImage(product, item.variantName);

                    return (
                      <motion.div
                        layout
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 24, height: 0, marginBottom: 0 }}
                        transition={{ duration: 0.22 }}
                        key={`${item.productId}-${item.variantName}`}
                        className="flex gap-4 p-4 bg-[#101010] border border-white/10"
                      >
                        <img
                          src={imgSrc}
                          alt={`${product.name} in ${item.variantName}`}
                          className="w-20 h-20 object-contain bg-[#181818] p-2 shrink-0"
                        />
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-heading text-sm font-bold text-white leading-tight">
                                {product.name}
                              </h3>
                              <p className="font-mono-tech text-[10px] text-[#A1A1AA] flex items-center gap-1.5 mt-1">
                                <span
                                  className="w-2.5 h-2.5 rounded-full inline-block border border-white/30"
                                  style={{ backgroundColor: item.variantHex }}
                                />
                                {item.variantName}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromBag(item.productId, item.variantName)}
                              aria-label={`Remove ${product.name}`}
                              className="text-[#A1A1AA] hover:text-[#E31E24] cursor-pointer active:scale-90 transition-transform"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <div className="inline-flex items-center border border-white/15 bg-[#080808]">
                              <button
                                type="button"
                                onClick={() => updateBagQty(item.productId, item.variantName, -1)}
                                aria-label="Decrease quantity"
                                className="p-1.5 hover:text-[#E31E24] cursor-pointer active:scale-90 transition-transform"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <motion.span
                                key={item.quantity}
                                initial={{ scale: 1.28, color: '#E31E24' }}
                                animate={{ scale: 1, color: '#FFFFFF' }}
                                className="px-2.5 font-mono-tech text-xs font-bold inline-block"
                              >
                                {item.quantity}
                              </motion.span>
                              <button
                                type="button"
                                onClick={() => updateBagQty(item.productId, item.variantName, 1)}
                                aria-label="Increase quantity"
                                className="p-1.5 hover:text-[#E31E24] cursor-pointer active:scale-90 transition-transform"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <motion.span
                              key={product.priceINR * item.quantity}
                              initial={{ opacity: 0.6 }}
                              animate={{ opacity: 1 }}
                              className="font-mono-tech text-sm font-bold text-white"
                            >
                              {formatINR(product.priceINR * item.quantity)}
                            </motion.span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>

            {/* Footer Totals */}
            {bag.length > 0 && !checkoutDone && (
              <div className="p-6 border-t border-white/10 bg-[#101010] space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#A1A1AA]">
                    <span>MRP Savings</span>
                    <motion.span key={bagSavings} className="font-mono-tech text-emerald-400">
                      -{formatINR(bagSavings)}
                    </motion.span>
                  </div>
                  <div className="flex justify-between font-bold text-lg text-white">
                    <span>Estimated Total</span>
                    <motion.span
                      key={bagSubtotal}
                      initial={{ scale: 1.08, color: '#E31E24' }}
                      animate={{ scale: 1, color: '#FFFFFF' }}
                      className="font-mono-tech inline-block"
                    >
                      {formatINR(bagSubtotal)}
                    </motion.span>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-[11px] font-mono-tech text-[#A1A1AA]">
                  <Info className="w-3.5 h-3.5 text-[#E31E24] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Showcase cart simulation — no external transaction or payment occurs.</span>
                </div>

                <button
                  type="button"
                  onClick={handleCheckoutDemo}
                  className="w-full py-3.5 bg-[#E31E24] hover:bg-[#B81419] text-white font-mono-tech text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Complete Demo Summary
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
