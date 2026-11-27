import React, { useEffect, useRef, useState } from 'react';
import { Menu, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { useStore } from '../../context/StoreContext';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'technology', label: 'Story', href: '#technology' },
  { id: 'products', label: 'Products', href: '#products' },
  { id: 'sound-lab', label: 'Sound Lab', href: '#sound-lab' },
  { id: 'engineered', label: 'Features', href: '#engineered' },
  { id: 'pricing', label: 'Pricing', href: '#pricing' },
];

interface NavbarProps {
  activeSection: string;
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection }) => {
  const { bagCount, compareIds, setBagOpen, setCompareOpen } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [magneticOffset, setMagneticOffset] = useState({ x: 0, y: 0 });
  const ctaRef = useRef<HTMLAnchorElement>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleMagneticMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = ctaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    setMagneticOffset({ x: relX * 0.22, y: relY * 0.22 });
  };

  const resetMagnetic = () => setMagneticOffset({ x: 0, y: 0 });

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled
          ? 'bg-[#080808]/92 backdrop-blur-md border-b border-white/10'
          : 'bg-transparent border-b border-transparent'
          }`}
      >
        {/* Spring Hairline Scroll Progress Bar */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
          className="h-[2px] w-full bg-[#E31E24]"
        />

        <div className="mx-auto flex h-16 md:h-[70px] max-w-[1360px] items-center justify-between gap-4 px-5 md:px-8">
          {/* Zone 1: Clean single-element boAt wordmark */}
          <a
            href="#home"
            aria-label="boAt Home"
            className="font-display text-2xl md:text-[28px] tracking-wide text-white whitespace-nowrap shrink-0 leading-none"
          >
            bo<span className="text-[#E31E24]">A</span>t
          </a>

          {/* Zone 2: Single-line navigation links with active underline */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`group relative py-1.5 text-sm font-medium tracking-wide whitespace-nowrap shrink-0 transition-colors duration-200 ${isActive ? 'text-white' : 'text-[#A1A1AA] hover:text-white'
                    }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 bottom-0 h-[2px] w-full bg-[#E31E24] transition-transform duration-200 origin-left ${isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Compare Pill + Magnetic Shop CTA + Live Bag + Mobile Trigger */}
          <div className="flex items-center gap-2.5 md:gap-3 shrink-0">
            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                aria-label={`Compare ${compareIds.length} selected products`}
                className="inline-flex h-10 items-center gap-1.5 border border-white/15 bg-[#101010] hover:border-[#E31E24] px-3 font-mono-tech text-xs font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#E31E24]" aria-hidden="true" />
                <span className="hidden sm:inline">Compare</span>
                <span className="bg-[#E31E24] px-1.5 py-0.5 text-[10px] text-white">
                  {compareIds.length}
                </span>
              </button>
            )}

            <a
              ref={ctaRef}
              href="#products"
              onMouseMove={handleMagneticMove}
              onMouseLeave={resetMagnetic}
              style={{
                transform: `translate3d(${magneticOffset.x}px, ${magneticOffset.y}px, 0)`,
              }}
              className="hidden sm:inline-flex items-center justify-center bg-[#E31E24] hover:bg-[#B81419] text-white text-xs md:text-sm font-semibold tracking-wide px-5 py-2.5 transition-all duration-150 whitespace-nowrap shrink-0 active:scale-95"
            >
              Shop Now
            </a>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={`Open shopping bag, ${bagCount} items`}
              className="group relative inline-flex h-10 min-w-10 items-center justify-center gap-2 border border-white/15 bg-[#101010] px-3 text-white hover:border-[#E31E24] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer active:scale-95"
            >
              <ShoppingBag
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:text-[#E31E24]"
                aria-hidden="true"
              />
              <motion.span
                key={bagCount}
                initial={{ scale: 1.35, color: '#E31E24' }}
                animate={{ scale: 1, color: '#FFFFFF' }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                data-testid="bag-counter"
                className="font-mono-tech text-xs font-semibold inline-block"
              >
                {bagCount}
              </motion.span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center border border-white/15 bg-[#101010] text-white hover:border-white/40 transition-colors cursor-pointer active:scale-95"
            >
              <motion.span
                key={mobileOpen ? 'close' : 'open'}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                transition={{ duration: 0.18 }}
                className="inline-flex"
              >
                {mobileOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </motion.span>
            </button>
          </div>
        </div>
      </header>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-[#080808]/96 backdrop-blur-lg lg:hidden overflow-y-auto"
          >
            <motion.nav
              aria-label="Mobile Navigation"
              initial={{ y: -24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -16, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex min-h-full flex-col justify-between px-6 pt-24 pb-10"
            >
              <div className="flex flex-col gap-1 border-t border-white/10 pt-5">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.a
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 + idx * 0.045, duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-baseline justify-between border-b border-white/10 py-3.5 text-white hover:text-[#E31E24] transition-colors"
                  >
                    <span className="font-display text-3xl tracking-wide uppercase">
                      {item.label}
                    </span>
                    <span className="font-mono-tech text-xs text-[#A1A1AA]">0{idx + 1}</span>
                  </motion.a>
                ))}
              </div>

              <div className="flex flex-col gap-3 pt-6">
                <a
                  href="#products"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-12 items-center justify-center bg-[#E31E24] text-sm font-semibold tracking-wide text-white"
                >
                  Shop Now
                </a>
                <a
                  href="#sound-lab"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-12 items-center justify-center border border-white/20 text-sm font-semibold tracking-wide text-white"
                >
                  Enter The Sound Lab
                </a>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
