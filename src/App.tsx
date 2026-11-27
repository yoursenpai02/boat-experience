import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/layout/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { ExplodedHeadphoneSection } from './components/sections/ExplodedHeadphoneSection';
import { ProductStorySection } from './components/sections/ProductStorySection';
import { ProductUniverseSection } from './components/sections/ProductUniverseSection';
import { SoundLabSection } from './components/sections/SoundLabSection';
import { EngineeredSection } from './components/sections/EngineeredSection';
import { FrequencyFinderSection } from './components/sections/FrequencyFinderSection';
import { CommunitySection } from './components/sections/CommunitySection';
import { PricingSection } from './components/sections/PricingSection';
import { FinalCtaFooter } from './components/sections/FinalCtaFooter';
import { ShoppingBagDrawer } from './components/drawers/ShoppingBagDrawer';
import { CompareDrawer } from './components/drawers/CompareDrawer';
import { ProductModal } from './components/drawers/ProductModal';
import { CinematicPreloader } from './components/ui/CinematicPreloader';
import { CustomCursor } from './components/ui/CustomCursor';

const OBSERVED_SECTION_IDS = [
  'home',
  'inside-the-sound',
  'technology',
  'products',
  'sound-lab',
  'engineered',
  'finder',
  'reviews',
  'pricing',
];

function ToastBanner() {
  const { lastAddedToast } = useStore();
  return (
    <AnimatePresence>
      {lastAddedToast && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 px-4 py-3 bg-[#101010] border border-[#E31E24] text-white font-mono-tech text-xs shadow-2xl"
        >
          {lastAddedToast}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [preloaderDone, setPreloaderDone] = useState(false);
  const handlePreloaderComplete = useCallback(() => setPreloaderDone(true), []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -50% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    OBSERVED_SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <StoreProvider>
      <CinematicPreloader onComplete={handlePreloaderComplete} />
      <CustomCursor />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#E31E24] focus:text-white focus:font-mono-tech focus:text-xs"
      >
        Skip to main content
      </a>

      <Navbar activeSection={activeSection} />

      <main id="main-content" data-preloader-done={preloaderDone}>
        <HeroSection ready={preloaderDone} />
        <ExplodedHeadphoneSection />
        <ProductStorySection />
        <ProductUniverseSection />
        <SoundLabSection />
        <EngineeredSection />
        <FrequencyFinderSection />
        <CommunitySection />
        <PricingSection />
      </main>

      <FinalCtaFooter />

      <ShoppingBagDrawer />
      <CompareDrawer />
      <ProductModal />
      <ToastBanner />
    </StoreProvider>
  );
}

export default App;
