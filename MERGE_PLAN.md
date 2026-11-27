# MERGE PLAN: boAt — ENGINEERED TO FEEL (Unified Edition)

**Date:** 2026-11-27  
**Project A (Workspace Root):** *boAt — ENGINEERED TO FEEL*  
**Project B (Reference Folder):** `boat-—-feel-the-frequency/` (*boAt — FEEL THE FREQUENCY*)  
**External Backup Location:** `C:\Users\najmu\.gemini\antigravity\brain\ae44ec72-4ec4-4d7b-a33e-2092d8fd893c\backups\`  

---

## 1. Component-by-Component Comparison

| Area | Project A (`nsu project`) | Project B (`boat-—-feel-the-frequency`) | Integration Decision |
| :--- | :--- | :--- | :--- |
| **Navbar** | Scroll-spy, Compare counter, Bag drawer trigger, Mobile menu, basic scroll bar | `motion/react` `useScroll` + `useSpring` hairline progress bar, magnetic `Shop Now`, animated underline, clean 3-zone layout | **Combine:** Adopt Project B's spring progress bar, magnetic CTA, and animated underlines; keep Project A's live Compare pill, Bag badge, and 6-section anchors. |
| **Hero** | Asymmetric 2-col layout with transparent Rockerz 550 cutout + tilt | Monumental centered `Anton` headline (`DON'T JUST HEAR. FEEL EVERYTHING.`), SVG acoustic rings + wave horizon, left/right callouts, `hero_headphones_campaign` radial-masked mouse parallax, bottom verified spec strip | **Retain Project B Visual Architecture + Unify:** Use Project B's `HeroSection.tsx` composition and `hero_headphones_campaign` visual, tuned so both CTAs sit comfortably inside a `1440×900` laptop viewport with zero clipping. |
| **Scroll Story** | `ScrollShowcase.tsx` (GSAP ScrollTrigger 3 chapters, Rockerz 550) | `ProductStorySection.tsx` (`useScroll` + `useTransform` scaling/ring shift + `onViewportEnter` 4 chapters across verified lineup) | **Retain Project B `ProductStorySection.tsx`:** Directly integrates `useScroll`/`useTransform` sticky storytelling with verified campaign renders and spec modal inspection. |
| **Product Universe** | 9 models with 27 real transparent colorway `.webp` cutouts (`getVariantImage`), Compare toggle, Details modal, category tabs | 8 models using `CSS filter` on 4 dark-stone renders, `AnimatePresence` filter transitions, perspective tilt cards | **Combine:** Merge Project B's perspective tilt card & `AnimatePresence` transitions with Project A's real model-specific transparent cutouts, real variant image switching, and `Compare` toggle. |
| **Sound Lab** | Mixing studio UI, vertical parametric faders (`studio-fader`), 24-bar spectrum, volume slider, `useWebAudioLab` | `audioLogic.ts` harmonic wave math (`computeWaveAmplitude` + unit tests), 5-band peaking `BiquadFilterNode` Web Audio chain, dB response spline curve, Bass/Vocal/Air telemetry | **Combine:** Merge Project B's `audioLogic.ts` waveform spline + `BiquadFilterNode` filter bank + unit tests with Project A's vertical studio faders, spectrum bars, and volume control. |
| **Engineering / Features** | ASAP™ Charge toggle, BEAST™ latency sync tester, ENx™ noise-floor toggle | `EngineeredSection.tsx` (`#FFFFFF`/`#F5F5F5`), `AnimatedCounter`, `editorial_macro_driver` visual, 3-preset ASAP Charge diagram, SVG Hybrid ANC attenuation toggle | **Combine:** Use Project B's `EngineeredSection.tsx` macro driver & ANC diagram + add Project A's interactive BEAST™ 65ms latency sync test and ENx™ call clarity demonstration. |
| **Product Finder** | 3-criteria matcher (Purpose + Category + Budget), Reset button, Compare action | `FrequencyFinderSection.tsx` dark editorial styling + `recommendProducts()` tested ranking algorithm | **Combine:** Upgrade Project B's styled `FrequencyFinderSection` to include all 3 criteria (Purpose, Category, INR Budget), Reset control, and Compare button backed by extended `audioLogic.ts`. |
| **Community & Social Proof** | 3 lifestyle vignettes with Wikimedia photos | `CommunitySection.tsx` light editorial split with `lifestyle_indian_music` Mumbai twilight portrait, `AnimatePresence` carousel, 3 hardware standard pillars, transparent disclaimer | **Retain Project B `CommunitySection.tsx`:** Keep `lifestyle_indian_music` portrait + animated carousel + 3 trust pillars + clear illustrative disclosure. |
| **Pricing & Comparison** | `PricingSection.tsx` compact comparison sheet + `CompareDrawer.tsx` (up to 3 items) | Specs in `ProductModal.tsx` only (no compact pricing sheet or side-by-side comparator) | **Retain & Refine Project A:** Keep compact `PricingSection.tsx` + `CompareDrawer.tsx` unified under the same visual system without repeating the main gallery. |
| **Shopping Bag & Modals** | `StoreContext` + `BagDrawer` + `ProductModal` | `ShoppingBagDrawer.tsx` + `ProductModal.tsx` + `audioLogic.ts` pure cart functions | **Combine:** One `StoreContext` backed by tested `audioLogic.ts` cart helpers, using Project B's refined `ShoppingBagDrawer` & `ProductModal` animations + Project A's real variant images & demo checkout. |
| **Final CTA & Footer** | `FinalCTA.tsx` + `Footer.tsx` | `FinalCtaFooter.tsx` (`cta_acoustic_void`, mouse-responsive depth, concentric SVG rings, official boAt external links, disclaimer) | **Retain Project B `FinalCtaFooter.tsx`:** Merge in Project A's Back-to-Top utility and unified section anchors. |

---

## 2. Best Features of Project A
1. Model-specific transparent boAt product cutouts (real colorway images per swatch via `getVariantImage`).
2. Side-by-side 3-product `CompareDrawer` specification matrix.
3. Compact INR `PricingSection` sheet with savings indicators and inline variant switching.
4. 3-criteria Product Finder (Use Case + Category + INR Budget) with Reset.
5. Interactive BEAST™ latency sync tester, ENx™ noise-floor toggle, and Sound Lab volume control.
6. GitHub Pages relative path architecture (`base: './'`) and `.github/workflows/deploy.yml`.

## 3. Best Features of Project B (`boat-—-feel-the-frequency`)
1. `HeroSection.tsx`: Iconic `Anton` display typography, SVG acoustic horizon, radial-masked `hero_headphones_campaign`, pointer parallax, and technical callouts.
2. `ProductStorySection.tsx`: `useScroll` + `useTransform` sticky 4-chapter hardware story.
3. 8 high-craft studio & lifestyle visuals (`hero_headphones_campaign`, `editorial_macro_driver`, `lifestyle_indian_music`, `cta_acoustic_void`, and concept category renders).
4. `audioLogic.ts` + `audioLogic.test.ts`: Deterministic unit-tested algorithms for INR formatting, category filtering, budget matching, recommendations, harmonic waves, and bag math.
5. `EngineeredSection.tsx`: Animated counters, macro driver visual, 3-preset ASAP™ Charge bar, and SVG Hybrid ANC attenuation wave.
6. `CommunitySection.tsx` & `FinalCtaFooter.tsx`: Cohesive Mumbai twilight editorial story carousel and atmospheric acoustic-void closing CTA.

---

## 4. Visual Assets Migrated & Unified
All 8 Project B visuals are migrated into `src/assets/images/campaign/` and optimized to `.webp` using static ES module imports (removing Project B's brittle `/src/assets/images/...` root-relative paths and custom Vite copy plugin):
- `hero_headphones_campaign.webp` → Hero & Story Ch. 02 (explicitly labeled studio concept visual)
- `editorial_macro_driver.webp` → Engineering Transducer Precision macro
- `lifestyle_indian_music.webp` → Community Mumbai twilight documentary portrait
- `cta_acoustic_void.webp` → Final CTA atmospheric void
- `product_rockerz_anc.webp`, `product_airdopes_tws.webp`, `product_stone_speaker.webp`, `product_smartwatch_amoled.webp` → Retained as campaign story visuals where appropriate, while the **Product Universe, Modals, Bag, and Compact Pricing** display verified **model-specific boAt product cutouts** (including newly fetched official `Rockerz 551ANC` & `Nirvana Ion ANC` cutouts!).

---

## 5. Product Catalog Reconciliation (10 Unified Models)
Zero duplicate IDs, zero mixed model specs (`Rockerz 550` ≠ `Rockerz 551ANC`):

1. `rockerz-551anc` — **boAt Rockerz 551ANC** (40mm dynamic, 35dB Hybrid ANC, 100H playback, ASAP 10m=10H, Dual EQ, BT v5.0)
2. `rockerz-550` — **boAt Rockerz 550** (50mm dynamic, 20H playback, BT v5.0 + AUX dual mode, physical isolation)
3. `rockerz-450` — **boAt Rockerz 450** (40mm dynamic, 15H playback, BT + AUX dual mode)
4. `nirvana-ion-anc` — **boAt Nirvana Ion ANC** (Crystal Bionic HiFi DSP, 32dB Hybrid ANC, 120H combined playback, Quad ENx mics, In-Ear Detection)
5. `airdopes-supreme` — **boAt Airdopes Supreme** (10mm×2 HWA dual drivers, 24-bit Spatial Audio, 50H playback, Quad AI ENx + Wind Noise Reduction, Multipoint)
6. `airdopes-311-pro` — **boAt Airdopes 311 Pro** (~50ms BEAST™ Mode, 50H playback, Dual-Mic ENx, BT v5.3, Transparent Lid)
7. `airdopes-141` — **boAt Airdopes 141** (8mm dynamic drivers, 42H playback, ASAP 5m=75m, BEAST™ Mode, ENx, IPX4)
8. `stone-1200` — **boAt Stone 1200** (14W RMS 76mm×2 + passive radiator, RGB LEDs, 9h/7h battery, IPX7, TWS, BT/AUX/USB/FM)
9. `stone-352` — **boAt Stone 352** (10W RMS 1.96" dual drivers, 12H playback, IPX7, TWS, Type-C/AUX/TF)
10. `lunar-call-pro` — **boAt Lunar Call Pro** (1.39" circular AMOLED 454×454 600 nits, Apollo 3.5 Blue Plus, BT calling, 700+ modes, up to 10 days, IP68)
11. `wave-call-2` — **boAt Wave Call 2** (1.83" HD curved 500 nits, Crest OS+, BT calling, 700+ modes, up to 6 days, IP67/IP68)

*(11 distinct verified boAt models, each with verified official colorway cutouts and clearly labeled illustrative INR retail pricing.)*

---

## 6. Dependency, Styling & Asset Path Conflicts Resolved
- **Removed unused backend/AI packages from Project B:** Do NOT bring in `@google/genai`, `express`, `dotenv`, `@types/express`, `autoprefixer`.
- **Animation Consolidation:** Standardize on `motion/react` (`useScroll`, `useTransform`, `useSpring`, `AnimatePresence`) across all sections and remove `gsap` dependency so there is ONE unified animation system with zero competing DOM transform controllers.
- **Typography Unified System:** `Anton` (display), `Plus Jakarta Sans` (body/heading), `JetBrains Mono` (technical specs/INR pricing), matching Project B's clean editorial contrast while fixing mobile line-height/clamp sizing.
- **GitHub Pages Safe Assets:** Replace Project B's `/src/assets/images/...` root-relative strings and custom Vite `copy-unbundled-src-assets` plugin with static ES module imports + `base: './'` in `vite.config.ts`.
- **Single Shared State:** One `StoreContext` wrapping `audioLogic.ts` pure helpers (`boat_engineered_bag_v1` with safe migration from `boat_frequency_bag_v1`).

---

## 7. Final Unified Homepage Order
1. `Navbar` (spring scroll progress, active section underline, magnetic CTA, Compare trigger, Bag trigger, mobile menu)
2. `HeroSection` (Gemini monumental `Anton` poster + `hero_headphones_campaign` + mouse parallax + both CTAs in viewport)
3. `ProductStorySection` (Scroll-driven 4-chapter hardware story)
4. `ProductUniverseSection` (Unified 11-model editorial showcase with perspective tilt, transparent colorway switching, Compare, Spec Modal, Add to Bag)
5. `SoundLabSection` (5-profile studio console: spline + 24-bar spectrum canvas, vertical faders, `BiquadFilterNode` synth preview, volume slider, Reset)
6. `EngineeredSection` (Light `#FFFFFF`/`#F5F5F5` contrast: `AnimatedCounter`, `editorial_macro_driver`, 3-preset ASAP Charge, BEAST latency sync bar, Hybrid ANC + ENx visualizers)
7. `FrequencyFinderSection` (3-criteria recommender: Use Case + Category + INR Budget, Reset, Compare, View, Add to Bag)
8. `CommunitySection` (`lifestyle_indian_music` documentary portrait, animated illustrative story carousel, 3 hardware trust pillars)
9. `PricingSection` (Compact INR comparison & quick-buy matrix without repeating the full card gallery)
10. `FinalCtaFooter` (`cta_acoustic_void` mouse-depth closing CTA + unified structured footer + Back to Top + disclaimers)
