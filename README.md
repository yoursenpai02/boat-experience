# boAt — ENGINEERED TO FEEL (The Sound Issue)

Conceptual Prompt AI-Thon brand landing page and interactive audio exhibition built with React, TypeScript, Vite, Tailwind CSS, GSAP, Motion, Canvas 2D, and Web Audio API.

> **Disclaimer:** This is an independent conceptual competition prototype created for the Prompt AI-Thon. It is not the official boAt store, collects no real payment details, displays illustrative Indian street prices alongside official MRP values, and uses synthesized Web Audio previews and illustrative listener vignettes.

## Key Features
- **Cinematic Layered Hero:** Z-depth typography interacting with studio hardware visuals and scroll parallax (`prefers-reduced-motion` compliant).
- **Interactive Product Universe:** Filterable gallery across Airdopes, Rockerz, Stone Speakers, and Smart Wearables with verified specs, colorway variants, and spec modals.
- **The Sound Lab:** 5 interactive modes (Bass, Gaming, Workout, Travel, Everyday), live 60fps HTML5 Canvas waveform, 5-band interactive EQ sliders, and muted-by-default Web Audio API acoustic synth with volume control.
- **Engineered Benefits:** Interactive ASAP™ Fast Charge timeline, BEAST™ Mode latency sync bar, and AI ENx™ noise-floor visualizer.
- **Find Your Frequency:** 3-step lifestyle product recommendation engine with transparent match explanations.
- **Pricing, Compare & Persistent Bag:** Side-by-side 3-product spec comparator and `localStorage`-persisted INR Shopping Bag drawer with demo checkout.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## GitHub Pages Deployment

The project is preconfigured with `base: './'` in `vite.config.ts` and relative static asset bundling:

1. Push this repository to GitHub on the `main` branch.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. The workflow at `.github/workflows/deploy.yml` will automatically build `dist/` and publish to GitHub Pages.
