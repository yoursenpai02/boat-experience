import heroCampaignImg from '../assets/images/campaign/hero-campaign.webp';
import macroDriverImg from '../assets/images/campaign/macro-driver.webp';
import lifestyleIndiaImg from '../assets/images/campaign/lifestyle-india.webp';
import ctaVoidImg from '../assets/images/campaign/cta-void.webp';
import storyRockerzImg from '../assets/images/campaign/story-rockerz.webp';
import storyAirdopesImg from '../assets/images/campaign/story-airdopes.webp';
import storyStoneImg from '../assets/images/campaign/story-stone.webp';
import storyWatchImg from '../assets/images/campaign/story-watch.webp';

import rockerz551Black from '../assets/images/products/rockerz-551anc-stellar-black.webp';
import rockerz551Sage from '../assets/images/products/rockerz-551anc-sage-green.webp';

import rockerz550Red from '../assets/images/products/rockerz-550-crimson-red.webp';
import rockerz550Black from '../assets/images/products/rockerz-550-matte-black.webp';
import rockerz550Green from '../assets/images/products/rockerz-550-army-green.webp';

import rockerz450Black from '../assets/images/products/rockerz-450-luscious-black.webp';
import rockerz450Beige from '../assets/images/products/rockerz-450-hazel-beige.webp';
import rockerz450Blue from '../assets/images/products/rockerz-450-aqua-blue.webp';

import nirvanaIonBlack from '../assets/images/products/nirvana-ion-anc-crystal-black.webp';
import nirvanaIonWhite from '../assets/images/products/nirvana-ion-anc-quartz-white.webp';
import nirvanaIonNorthern from '../assets/images/products/nirvana-ion-anc-northern-lights.webp';

import airdopesSupremeBlack from '../assets/images/products/airdopes-supreme-classic-black.webp';
import airdopesSupremeWhite from '../assets/images/products/airdopes-supreme-swedish-white.webp';
import airdopesSupremeBlue from '../assets/images/products/airdopes-supreme-sporty-blue.webp';

import airdopes311Black from '../assets/images/products/airdopes-311-pro-active-black.webp';
import airdopes311Grey from '../assets/images/products/airdopes-311-pro-space-grey.webp';
import airdopes311Lavender from '../assets/images/products/airdopes-311-pro-lavender-rush.webp';

import airdopes141Black from '../assets/images/products/airdopes-141-bold-black.webp';
import airdopes141Grey from '../assets/images/products/airdopes-141-cyan-cider.webp';
import airdopes141White from '../assets/images/products/airdopes-141-pure-ivory.webp';

import stone1200Black from '../assets/images/products/stone-1200-midnight-black.webp';
import stone1200Blue from '../assets/images/products/stone-1200-raging-blue.webp';
import stone1200Maroon from '../assets/images/products/stone-1200-crimson-maroon.webp';

import stone352Black from '../assets/images/products/stone-352-raging-black.webp';
import stone352Grey from '../assets/images/products/stone-352-groovy-grey.webp';
import stone352Blue from '../assets/images/products/stone-352-vibing-blue.webp';

import lunarCallBlack from '../assets/images/products/lunar-call-pro-charcoal-black.webp';
import lunarCallBlue from '../assets/images/products/lunar-call-pro-deep-blue.webp';
import lunarCallPink from '../assets/images/products/lunar-call-pro-cherry-blossom.webp';

import waveCallBlack from '../assets/images/products/wave-call-2-active-black.webp';
import waveCallGrey from '../assets/images/products/wave-call-2-cool-grey.webp';
import waveCallPink from '../assets/images/products/wave-call-2-cherry-blossom.webp';

export type ProductCategory =
  | 'Airdopes'
  | 'Rockerz Headphones'
  | 'Stone Speakers'
  | 'Smart Wearables';

export type SoundProfileId =
  | 'BASS'
  | 'GAMING'
  | 'WORKOUT'
  | 'TRAVEL'
  | 'EVERYDAY';

export type FinderPurpose =
  | 'Music'
  | 'Gaming'
  | 'Fitness'
  | 'Travel'
  | 'Everyday';

export type FinderBudget = 'under-1500' | '1500-2500' | 'above-2500';

export interface ProductVariant {
  name: string;
  hex: string;
  image: string;
}

export interface ProductSpecRow {
  label: string;
  value: string;
}

export interface BoatProduct {
  id: string;
  name: string;
  category: ProductCategory;
  priceINR: number;
  mrpINR: number;
  tagline: string;
  summary: string;
  flagship?: boolean;
  highlightMetric: string;
  highlightLabel: string;
  image: string;
  imageAlt: string;
  officialUrl: string;
  variants: ProductVariant[];
  keyFeatures: string[];
  specs: ProductSpecRow[];
  purposes: FinderPurpose[];
  purposeReasons: Partial<Record<FinderPurpose, string>>;
}

export interface SoundProfile {
  id: SoundProfileId;
  label: string;
  subtitle: string;
  description: string;
  /** Gain values in dB (-12 to +12) for 60Hz, 250Hz, 1kHz, 4kHz, 12kHz */
  eqGains: [number, number, number, number, number];
  waveSpeed: number;
  recommendedProductId: string;
  lifestyleHighlights: string[];
  ctaLabel: string;
}

export interface CommunityStory {
  id: string;
  persona: string;
  city: string;
  context: string;
  productUsed: string;
  productId: string;
  quote: string;
  focusMetric: string;
}

export const MEDIA_ASSETS = {
  heroCampaign: heroCampaignImg,
  macroDriver: macroDriverImg,
  lifestyleIndia: lifestyleIndiaImg,
  ctaVoid: ctaVoidImg,
  storyRockerz: storyRockerzImg,
  storyAirdopes: storyAirdopesImg,
  storyStone: storyStoneImg,
  storyWatch: storyWatchImg,
} as const;

export const EQ_BANDS = [
  { freq: '60 Hz', label: 'Sub Bass', hz: 60 },
  { freq: '250 Hz', label: 'Low Warmth', hz: 250 },
  { freq: '1 kHz', label: 'Vocal Core', hz: 1000 },
  { freq: '4 kHz', label: 'Presence', hz: 4000 },
  { freq: '12 kHz', label: 'Air & Detail', hz: 12000 },
] as const;

export const BOAT_CATALOG: BoatProduct[] = [
  {
    id: 'rockerz-551anc',
    name: 'boAt Rockerz 551ANC',
    category: 'Rockerz Headphones',
    priceINR: 2499,
    mrpINR: 7990,
    tagline: '35dB Hybrid ANC over-ear sanctuary with 100-hour endurance.',
    summary:
      'Engineered with 40mm dynamic drivers, Dual EQ tuning (Signature and Balanced), Ambient Sound Mode, and ASAP Charge delivering 10 hours of listening from a 10-minute top-up.',
    flagship: true,
    highlightMetric: '100H',
    highlightLabel: 'Total Playback',
    image: rockerz551Black,
    imageAlt: 'boAt Rockerz 551ANC wireless over-ear headphones in Stellar Black',
    officialUrl: 'https://www.boat-lifestyle.com/products/rockerz-551-anc-noise-cancelling-headphone',
    variants: [
      { name: 'Stellar Black', hex: '#141416', image: rockerz551Black },
      { name: 'Sage Green', hex: '#718373', image: rockerz551Sage },
    ],
    keyFeatures: [
      'Up to 35dB Hybrid Active Noise Cancellation',
      '40mm dynamic drivers with boAt Signature Sound',
      'Up to 100 hours playback (ANC off)',
      'ASAP Charge: 10 min charge for 10 hrs playback',
    ],
    specs: [
      { label: 'Drivers / Display', value: '40mm Dynamic' },
      { label: 'Noise / Protection', value: 'Up to 35dB Hybrid ANC' },
      { label: 'Battery Life', value: 'Up to 100 Hours' },
      { label: 'Fast Charging', value: 'ASAP Charge (10m = 10H)' },
      { label: 'Connectivity', value: 'Bluetooth v5.0 / Type-C' },
      { label: 'Smart Features', value: 'Ambient Mode + Dual EQ + ENx' },
    ],
    purposes: ['Music', 'Travel', 'Everyday'],
    purposeReasons: {
      Music: '40mm dynamic drivers with Signature and Balanced Dual EQ deliver full-spectrum punch.',
      Travel: '35dB Hybrid ANC silences cabin and train hum while 100H battery spans multi-city trips.',
      Everyday: 'Over-ear cushioned comfort with Ambient Mode keeps you aware during office calls and commutes.',
    },
  },
  {
    id: 'nirvana-ion-anc',
    name: 'boAt Nirvana Ion ANC',
    category: 'Airdopes',
    priceINR: 1799,
    mrpINR: 9990,
    tagline: '120 hours of pocket-sized power with Crystal Bionic Sound.',
    summary:
      'True wireless flagship combining up to 32dB Hybrid ANC, HiFi DSP acoustic tuning, in-ear wear detection, and quad ENx microphones for uninterrupted commutes and deep work.',
    highlightMetric: '120H',
    highlightLabel: 'Case Playback',
    image: nirvanaIonBlack,
    imageAlt: 'boAt Nirvana Ion ANC true wireless earbuds in Crystal Black',
    officialUrl: 'https://www.boat-lifestyle.com/products/nirvana-ion-anc-earbuds',
    variants: [
      { name: 'Crystal Black', hex: '#18181B', image: nirvanaIonBlack },
      { name: 'Quartz White', hex: '#E5E7EB', image: nirvanaIonWhite },
      { name: 'Northern Lights', hex: '#0F766E', image: nirvanaIonNorthern },
    ],
    keyFeatures: [
      'Up to 32dB Hybrid ANC with Hearables App',
      'Crystal Bionic Sound powered by HiFi DSP',
      'Up to 120 hours combined playback',
      'Quad Mics with ENx voice clarity + In-Ear Detection',
    ],
    specs: [
      { label: 'Drivers / Display', value: 'Crystal Bionic HiFi DSP' },
      { label: 'Noise / Protection', value: 'Up to 32dB Hybrid ANC' },
      { label: 'Battery Life', value: 'Up to 120 Hours' },
      { label: 'Fast Charging', value: 'ASAP Charge via USB Type-C' },
      { label: 'Connectivity', value: 'Bluetooth v5.2 + BEAST Mode' },
      { label: 'Smart Features', value: 'Quad ENx + In-Ear Detection' },
    ],
    purposes: ['Travel', 'Music', 'Everyday', 'Gaming'],
    purposeReasons: {
      Travel: '32dB Hybrid ANC and 120H total stamina eliminate charger anxiety on long journeys.',
      Music: 'Crystal Bionic Sound powered by HiFi DSP keeps bass controlled and vocals crisp.',
      Everyday: 'In-ear detection and quad ENx mics transition effortlessly between playlists and work calls.',
      Gaming: 'BEAST Mode tightens audio-visual sync while ANC keeps distractions out.',
    },
  },
  {
    id: 'airdopes-supreme',
    name: 'boAt Airdopes Supreme',
    category: 'Airdopes',
    priceINR: 1199,
    mrpINR: 5990,
    tagline: '24-bit Spatial Audio paired with Quad-Mic AI ENx & Multipoint.',
    summary:
      'Engineered with HWA-powered dual 10mm drivers, Seamless Multipoint pairing, Google Fast Pair, and up to 50 hours of playback for transitions from metro commutes to desk calls.',
    highlightMetric: '50H',
    highlightLabel: 'Spatial Audio',
    image: airdopesSupremeBlack,
    imageAlt: 'boAt Airdopes Supreme true wireless earbuds in Classic Black',
    officialUrl: 'https://www.boat-lifestyle.com/products/airdopes-supreme-long-playback-earbuds',
    variants: [
      { name: 'Classic Black', hex: '#18181B', image: airdopesSupremeBlack },
      { name: 'Swedish White', hex: '#E5E7EB', image: airdopesSupremeWhite },
      { name: 'Sporty Blue', hex: '#2563EB', image: airdopesSupremeBlue },
    ],
    keyFeatures: [
      '10mm × 2 HWA Dual Drivers with 24-bit Spatial Audio',
      'Seamless Multipoint + Google Fast Pair + IWP',
      'Quad Mics AI ENx with Wind Noise Reduction',
      'Up to 50 hours playback + ASAP Charge (10m = 150m)',
    ],
    specs: [
      { label: 'Drivers / Display', value: '10mm × 2 Dual (24-bit Spatial)' },
      { label: 'Noise / Protection', value: 'IPX4 Splash & Sweat Rated' },
      { label: 'Battery Life', value: 'Up to 50 Hours' },
      { label: 'Fast Charging', value: 'ASAP Charge (10m = 150m)' },
      { label: 'Connectivity', value: 'Multipoint + ~65ms BEAST Mode' },
      { label: 'Smart Features', value: 'Quad AI ENx + Hearables App' },
    ],
    purposes: ['Everyday', 'Music', 'Travel'],
    purposeReasons: {
      Everyday: 'Seamless Multipoint lets you switch between laptop calls and phone playlists instantly.',
      Music: 'Dual 10mm HWA drivers and 24-bit Spatial Audio create wide vocal and bass separation.',
      Travel: 'Wind noise reduction on Quad AI ENx keeps calls clear across noisy transit platforms.',
    },
  },
  {
    id: 'airdopes-311-pro',
    name: 'boAt Airdopes 311 Pro',
    category: 'Airdopes',
    priceINR: 799,
    mrpINR: 4990,
    tagline: 'Transparent lid minimalism with ~50ms BEAST Mode latency lock.',
    summary:
      'Built for competitive lobbies and everyday value—combining a smoked transparent lid, Bluetooth v5.3 Instant Wake & Pair, dual ENx mics, and 50 hours of total playback.',
    highlightMetric: '50ms',
    highlightLabel: 'BEAST Sync',
    image: airdopes311Black,
    imageAlt: 'boAt Airdopes 311 Pro true wireless earbuds with transparent case lid',
    officialUrl: 'https://www.boat-lifestyle.com/products/airdopes-311-pro-wireless-earbuds',
    variants: [
      { name: 'Active Black', hex: '#141416', image: airdopes311Black },
      { name: 'Space Grey', hex: '#6B7280', image: airdopes311Grey },
      { name: 'Lavender Rush', hex: '#A78BFA', image: airdopes311Lavender },
    ],
    keyFeatures: [
      '~50ms BEAST Mode low latency for competitive gaming',
      'Bluetooth v5.3 with Instant Wake & Pair (IWP)',
      'Up to 50 hours total playback via Type-C',
      'Dual-mic ENx call clarity + transparent top lid',
    ],
    specs: [
      { label: 'Drivers / Display', value: '10mm Dynamic Drivers' },
      { label: 'Noise / Protection', value: 'IPX4 Splash Resistant' },
      { label: 'Battery Life', value: 'Up to 50 Hours' },
      { label: 'Fast Charging', value: 'ASAP Charge (USB Type-C)' },
      { label: 'Connectivity', value: 'BT v5.3 + ~50ms BEAST Mode' },
      { label: 'Smart Features', value: 'Dual-Mic ENx + Transparent Lid' },
    ],
    purposes: ['Gaming', 'Everyday'],
    purposeReasons: {
      Gaming: '~50ms BEAST Mode syncs footsteps and tactical cues cleanly under ₹1,500.',
      Everyday: 'Compact transparent-lid case, BT v5.3, and 50-hour battery simplify campus days.',
    },
  },
  {
    id: 'airdopes-141',
    name: 'boAt Airdopes 141',
    category: 'Airdopes',
    priceINR: 999,
    mrpINR: 4490,
    tagline: 'ASAP fast-charge workhorse with 8mm drivers and IPX4 sweat shield.',
    summary:
      'Equipped with 8mm dynamic drivers, up to 42 hours total playback, BEAST Mode low latency, ENx calling clarity, and rapid ASAP charging delivering 75 minutes in 5 minutes.',
    highlightMetric: '42H',
    highlightLabel: 'ASAP 5m=75m',
    image: airdopes141Black,
    imageAlt: 'boAt Airdopes 141 true wireless earbuds in Bold Black',
    officialUrl: 'https://www.boat-lifestyle.com/products/airdopes-141',
    variants: [
      { name: 'Bold Black', hex: '#111113', image: airdopes141Black },
      { name: 'Cyan Cider', hex: '#52525B', image: airdopes141Grey },
      { name: 'Pure Ivory', hex: '#E4E4E7', image: airdopes141White },
    ],
    keyFeatures: [
      'ASAP Charge: 5 minutes gives 75 minutes playback',
      '8mm dynamic drivers with boAt Signature Sound',
      'Up to 42 hours total playtime + BEAST Mode',
      'IPX4 sweat & water resistance + ENx mics',
    ],
    specs: [
      { label: 'Drivers / Display', value: '8mm Dynamic Drivers' },
      { label: 'Noise / Protection', value: 'IPX4 Sweat & Splash Resistant' },
      { label: 'Battery Life', value: 'Up to 42 Hours' },
      { label: 'Fast Charging', value: 'ASAP Charge (5m = 75m)' },
      { label: 'Connectivity', value: 'Bluetooth + BEAST Mode + IWP' },
      { label: 'Smart Features', value: 'ENx Technology Microphones' },
    ],
    purposes: ['Fitness', 'Gaming', 'Everyday', 'Music'],
    purposeReasons: {
      Fitness: 'IPX4 sweat resistance and 5-minute ASAP Charge rescue workouts right before warm-ups.',
      Gaming: 'BEAST Mode tightens wireless delay for mobile lobbies under ₹1,500.',
      Everyday: '42-hour battery and ENx mics cover classes, commutes, and calls effortlessly.',
      Music: '8mm dynamic drivers deliver energetic signature punch in a lightweight fit.',
    },
  },
  {
    id: 'rockerz-550',
    name: 'boAt Rockerz 550',
    category: 'Rockerz Headphones',
    priceINR: 1599,
    mrpINR: 4999,
    tagline: '50mm dynamic bass drivers wrapped in plush physical isolation.',
    summary:
      'Over-ear acoustic powerhouse featuring massive 50mm dynamic drivers, a 500mAh battery for up to 20 hours playback, plush ear cushions, and dual Bluetooth v5.0 plus AUX playback.',
    highlightMetric: '50mm',
    highlightLabel: 'Bass Drivers',
    image: rockerz550Red,
    imageAlt: 'boAt Rockerz 550 over-ear wireless headphones in Crimson Red',
    officialUrl: 'https://www.boat-lifestyle.com/products/rockerz-550',
    variants: [
      { name: 'Crimson Red', hex: '#E31E24', image: rockerz550Red },
      { name: 'Matte Black', hex: '#181818', image: rockerz550Black },
      { name: 'Army Green', hex: '#4B533E', image: rockerz550Green },
    ],
    keyFeatures: [
      'Massive 50mm dynamic drivers for deep bass',
      'Up to 20 hours playback via 500mAh cell',
      'Dual Mode: Bluetooth v5.0 + physical 3.5mm AUX',
      'Ergonomic padded earcups for physical noise isolation',
    ],
    specs: [
      { label: 'Drivers / Display', value: '50mm Dynamic Drivers' },
      { label: 'Noise / Protection', value: 'Physical Noise Isolation Cushions' },
      { label: 'Battery Life', value: 'Up to 20 Hours (500mAh)' },
      { label: 'Fast Charging', value: 'Standard USB Charging' },
      { label: 'Connectivity', value: 'Bluetooth v5.0 + 3.5mm AUX' },
      { label: 'Smart Features', value: 'On-Cup Controls + Built-in Mic' },
    ],
    purposes: ['Music', 'Gaming'],
    purposeReasons: {
      Music: '50mm drivers move serious low-end air with deep physical earcup seal.',
      Gaming: 'Wired 3.5mm AUX fallback delivers zero-lag PC or console audio anytime.',
    },
  },
  {
    id: 'rockerz-450',
    name: 'boAt Rockerz 450',
    category: 'Rockerz Headphones',
    priceINR: 1499,
    mrpINR: 3990,
    tagline: 'Compact on-ear wireless comfort with 40mm drivers and dual BT + AUX.',
    summary:
      'Lightweight everyday on-ear headphones combining 40mm dynamic drivers, plush padded ear cushions, up to 15 hours of playback, and seamless Bluetooth plus AUX switching.',
    highlightMetric: '15H',
    highlightLabel: 'BT + AUX Dual',
    image: rockerz450Black,
    imageAlt: 'boAt Rockerz 450 on-ear wireless headphones in Luscious Black',
    officialUrl: 'https://www.boat-lifestyle.com/products/rockerz-450',
    variants: [
      { name: 'Luscious Black', hex: '#141414', image: rockerz450Black },
      { name: 'Hazel Beige', hex: '#C6B7A4', image: rockerz450Beige },
      { name: 'Aqua Blue', hex: '#3D7EA6', image: rockerz450Blue },
    ],
    keyFeatures: [
      '40mm dynamic drivers tuned for boAt Signature Sound',
      'Up to 15 hours continuous playback (300mAh)',
      'Dual connectivity via Bluetooth or AUX cable',
      'Integrated earcup controls + voice assistant',
    ],
    specs: [
      { label: 'Drivers / Display', value: '40mm Dynamic Drivers' },
      { label: 'Noise / Protection', value: 'On-Ear Padded Comfort' },
      { label: 'Battery Life', value: 'Up to 15 Hours (300mAh)' },
      { label: 'Fast Charging', value: 'Standard USB Charging' },
      { label: 'Connectivity', value: 'Bluetooth + 3.5mm AUX' },
      { label: 'Smart Features', value: 'Voice Assistant + Cup Controls' },
    ],
    purposes: ['Everyday', 'Music'],
    purposeReasons: {
      Everyday: 'Compact on-ear footprint switches between phone Bluetooth and laptop AUX effortlessly.',
      Music: '40mm drivers pack crisp signature punch under ₹1,500.',
    },
  },
  {
    id: 'stone-1200',
    name: 'boAt Stone 1200',
    category: 'Stone Speakers',
    priceINR: 3499,
    mrpINR: 6990,
    tagline: '14W RMS stereo punch wrapped in IPX7 splash-proof acoustic armor.',
    summary:
      'Built for terrace sessions and road trips with dual 76mm full-range drivers, passive bass radiator, 5200mAh cell, TWS stereo pairing, ambient RGB LEDs, and BT/AUX/USB/FM modes.',
    highlightMetric: '14W',
    highlightLabel: 'RMS · IPX7',
    image: stone1200Black,
    imageAlt: 'boAt Stone 1200 portable waterproof Bluetooth speaker in Midnight Black',
    officialUrl: 'https://www.boat-lifestyle.com/products/stone-1200',
    variants: [
      { name: 'Midnight Black', hex: '#111111', image: stone1200Black },
      { name: 'Raging Blue', hex: '#1E4E8C', image: stone1200Blue },
      { name: 'Crimson Maroon', hex: '#7F1D1D', image: stone1200Maroon },
    ],
    keyFeatures: [
      '14W stereo output (76mm × 2 + passive bass radiator)',
      'IPX7 water and splash resistance + carry strap',
      'TWS feature to link two Stone 1200 speakers',
      '5200mAh battery (9h RGB off / 7h RGB on) + BT/AUX/USB/FM',
    ],
    specs: [
      { label: 'Drivers / Display', value: '14W (76mm × 2 + Passive Radiator)' },
      { label: 'Noise / Protection', value: 'IPX7 Water & Splash Rated' },
      { label: 'Battery Life', value: '5200mAh (9H / 7H RGB)' },
      { label: 'Fast Charging', value: 'USB Charging Port' },
      { label: 'Connectivity', value: 'BT v5.0 / AUX / USB / FM / TWS' },
      { label: 'Smart Features', value: 'Ambient RGB LEDs + Carry Strap' },
    ],
    purposes: ['Music', 'Travel', 'Fitness'],
    purposeReasons: {
      Music: 'Dual 76mm drivers and a passive bass radiator deliver room-filling 14W stereo depth.',
      Travel: 'IPX7 water protection, FM/USB modes, and carry strap are built for outdoor escapes.',
      Fitness: 'Powers garage workouts and outdoor crew sessions with authoritative bass.',
    },
  },
  {
    id: 'stone-352',
    name: 'boAt Stone 352',
    category: 'Stone Speakers',
    priceINR: 1499,
    mrpINR: 3490,
    tagline: 'Compact 10W RMS cylinder engineered for 12-hour anywhere playback.',
    summary:
      'Cylindrical 1.96-inch dual acoustic drivers encased in an IPX7 water-resistant chassis with 2200mAh battery, Type-C charging, AUX/TF card modes, and TWS stereo pairing.',
    highlightMetric: '10W',
    highlightLabel: 'RMS · 12H',
    image: stone352Black,
    imageAlt: 'boAt Stone 352 compact cylindrical Bluetooth speaker in Raging Black',
    officialUrl: 'https://www.boat-lifestyle.com/products/stone-352',
    variants: [
      { name: 'Raging Black', hex: '#141414', image: stone352Black },
      { name: 'Groovy Grey', hex: '#6B7280', image: stone352Grey },
      { name: 'Vibing Blue', hex: '#2563EB', image: stone352Blue },
    ],
    keyFeatures: [
      '10W RMS stereo output with 1.96" dual drivers',
      'Up to 12 hours playtime (2200mAh) + Type-C',
      'IPX7 water and splash resistance',
      'TWS dual-speaker pairing + AUX / TF Card',
    ],
    specs: [
      { label: 'Drivers / Display', value: '10W RMS (1.96" Dual Drivers)' },
      { label: 'Noise / Protection', value: 'IPX7 Water & Splash Rated' },
      { label: 'Battery Life', value: 'Up to 12 Hours (2200mAh)' },
      { label: 'Fast Charging', value: 'USB Type-C Fast Charging' },
      { label: 'Connectivity', value: 'BT v5.0 / AUX / TF Card / TWS' },
      { label: 'Smart Features', value: 'Compact Cylindrical Grip' },
    ],
    purposes: ['Music', 'Travel', 'Everyday', 'Fitness'],
    purposeReasons: {
      Music: 'Balanced 10W RMS stereo sound in a bottle-sleeve silhouette under ₹1,500.',
      Travel: '12-hour stamina and IPX7 rainproofing survive poolside and monsoon plans.',
      Everyday: 'Type-C charging shares the same cable as your phone and earbuds.',
      Fitness: 'Splash-proof rugged build fuels outdoor runs and terrace sets.',
    },
  },
  {
    id: 'lunar-call-pro',
    name: 'boAt Lunar Call Pro',
    category: 'Smart Wearables',
    priceINR: 1999,
    mrpINR: 6990,
    tagline: '1.39-inch circular AMOLED clarity with Apollo 3.5 Blue Plus.',
    summary:
      'Precision circular timepiece housing a crisp 454×454 Always-On AMOLED panel (~600 nits), Bluetooth calling with 10 favorite contacts, 700+ active modes, and IP68 protection.',
    highlightMetric: '1.39"',
    highlightLabel: 'AMOLED 600 Nit',
    image: lunarCallBlack,
    imageAlt: 'boAt Lunar Call Pro circular AMOLED smartwatch in Charcoal Black',
    officialUrl: 'https://www.boat-lifestyle.com/products/lunar-call-pro-heart-rate-monitoring-smart-watch',
    variants: [
      { name: 'Charcoal Black', hex: '#1C1C1F', image: lunarCallBlack },
      { name: 'Deep Blue', hex: '#1E3A8A', image: lunarCallBlue },
      { name: 'Cherry Blossom', hex: '#D47B86', image: lunarCallPink },
    ],
    keyFeatures: [
      '1.39-inch circular AMOLED (454×454, AOD, ~600 nits)',
      'Bluetooth calling with dial pad & 10 saved contacts',
      '700+ active modes with Heart Rate, SpO2 & Sleep',
      'IP68 dust & water resistance + up to 10-day battery',
    ],
    specs: [
      { label: 'Drivers / Display', value: '1.39" AMOLED (454×454, 600 Nits)' },
      { label: 'Noise / Protection', value: 'IP68 Dust & Water Rated' },
      { label: 'Battery Life', value: 'Up to 10 Days (260mAh)' },
      { label: 'Fast Charging', value: 'Magnetic Pin Charger' },
      { label: 'Connectivity', value: 'BT Calling + Apollo 3.5 Blue Plus' },
      { label: 'Smart Features', value: '700+ Modes · HR · SpO2 · Sleep' },
    ],
    purposes: ['Fitness', 'Everyday', 'Travel'],
    purposeReasons: {
      Fitness: '700+ active modes, HR/SpO2 sensors, and IP68 sealing track every training block.',
      Everyday: '600-nit Always-On AMOLED dial with wrist calling keeps workdays uncluttered.',
      Travel: 'Up to 10-day endurance and outdoor visibility keep notifications effortless.',
    },
  },
  {
    id: 'wave-call-2',
    name: 'boAt Wave Call 2',
    category: 'Smart Wearables',
    priceINR: 1399,
    mrpINR: 6999,
    tagline: '1.83-inch 2.5D curved HD display powered by Crest OS+.',
    summary:
      'Spacious 500-nit HD screen paired with Crest OS+, Bluetooth calling dial pad, 1000+ customizable watch faces with DIY studio, 700+ active modes, and IP67/IP68 durability.',
    highlightMetric: '1.83"',
    highlightLabel: 'Crest OS+ HD',
    image: waveCallBlack,
    imageAlt: 'boAt Wave Call 2 smartwatch with 1.83-inch curved display in Active Black',
    officialUrl: 'https://www.boat-lifestyle.com/products/wave-call-2-bluetooth-calling-smartwatch',
    variants: [
      { name: 'Active Black', hex: '#141414', image: waveCallBlack },
      { name: 'Cool Grey', hex: '#71717A', image: waveCallGrey },
      { name: 'Cherry Blossom', hex: '#D47B86', image: waveCallPink },
    ],
    keyFeatures: [
      '1.83-inch 2.5D curved HD display (500 nits)',
      'Crest OS+ with 1000+ watch faces & DIY Studio',
      'Bluetooth calling with dial pad & 10 contacts',
      '700+ active modes + IP67/IP68 resistance',
    ],
    specs: [
      { label: 'Drivers / Display', value: '1.83" HD Curved (240×284, 500 Nits)' },
      { label: 'Noise / Protection', value: 'IP67 / IP68 Dust & Splash Rated' },
      { label: 'Battery Life', value: 'Up to 6 Days (30D Standby)' },
      { label: 'Fast Charging', value: 'Magnetic Charger' },
      { label: 'Connectivity', value: 'BT Calling + Crest OS+' },
      { label: 'Smart Features', value: '1000+ Faces · 700+ Modes · SpO2' },
    ],
    purposes: ['Fitness', 'Everyday', 'Travel'],
    purposeReasons: {
      Fitness: '700+ sports modes, SpO2, and HR tracking under ₹1,500.',
      Everyday: 'Large 1.83-inch display makes calls and DIY watch faces effortless to read.',
      Travel: 'Wrist calling and 6-day battery handle daily errands and short trips cleanly.',
    },
  },
];

export const SOUND_PROFILES: SoundProfile[] = [
  {
    id: 'BASS',
    label: 'BASS',
    subtitle: 'Sub-60Hz Physical Impact',
    description:
      'Pushes sub-bass warmth and low-end punch forward so kick drums, 808s, and drops carry chest resonance without muddying upper vocals.',
    eqGains: [9, 6, -1, 2, 4],
    waveSpeed: 1.0,
    recommendedProductId: 'stone-1200',
    lifestyleHighlights: [
      'Dual 76mm drivers + passive bass radiator',
      '14W RMS stereo projection for rooms & terraces',
      'TWS pairing doubles low-end authority',
    ],
    ctaLabel: 'Inspect Stone 1200',
  },
  {
    id: 'GAMING',
    label: 'GAMING',
    subtitle: 'Spatial Precision & 50ms Sync',
    description:
      'Tightens sub-bass rumble while elevating 4 kHz upper-midrange cues so footsteps, reloads, and squad comms cut cleanly through battle audio.',
    eqGains: [2, -2, 3, 8, 6],
    waveSpeed: 1.45,
    recommendedProductId: 'airdopes-311-pro',
    lifestyleHighlights: [
      '~50ms BEAST Mode ultra-low latency link',
      'Bluetooth v5.3 Instant Wake & Pair',
      'Dual-mic ENx keeps squad voice chatter crisp',
    ],
    ctaLabel: 'Inspect Airdopes 311 Pro',
  },
  {
    id: 'WORKOUT',
    label: 'WORKOUT',
    subtitle: 'High-Tempo Momentum Curve',
    description:
      'Energetic V-shaped adrenaline curve pairing driving 60 Hz rhythm with treble sparkle—matched to rapid ASAP Charge & IPX4 sweat endurance.',
    eqGains: [7, 3, -2, 5, 7],
    waveSpeed: 1.35,
    recommendedProductId: 'airdopes-141',
    lifestyleHighlights: [
      'ASAP Charge: 5 minutes fuels 75 minutes play',
      'IPX4 sweat and splash endurance',
      'Up to 42 hours total playback',
    ],
    ctaLabel: 'Inspect Airdopes 141',
  },
  {
    id: 'TRAVEL',
    label: 'TRAVEL',
    subtitle: 'Cabin Isolation & Balanced Stage',
    description:
      'Sculpted to counter low-frequency flight and metro drone while lifting vocal clarity and airy top-end detail for long-haul playlists.',
    eqGains: [3, 1, 4, 3, 5],
    waveSpeed: 0.78,
    recommendedProductId: 'rockerz-551anc',
    lifestyleHighlights: [
      'Up to 35dB Hybrid ANC silences transit rumble',
      '100-hour endurance covers weeks of commuting',
      'ASAP Charge: 10 mins delivers 10 hours playback',
    ],
    ctaLabel: 'Inspect Rockerz 551ANC',
  },
  {
    id: 'EVERYDAY',
    label: 'EVERYDAY',
    subtitle: 'Natural Reference Clarity',
    description:
      'Even, fatigue-free acoustic contour tuned for back-to-back calls, lo-fi study sessions, and eclectic daily listening across every genre.',
    eqGains: [2, 2, 3, 2, 2],
    waveSpeed: 0.92,
    recommendedProductId: 'nirvana-ion-anc',
    lifestyleHighlights: [
      '120-hour total playback with charging case',
      'Crystal Bionic Sound powered by HiFi DSP',
      'In-ear detection pauses audio automatically',
    ],
    ctaLabel: 'Inspect Nirvana Ion ANC',
  },
];

export const SAMPLE_COMMUNITY_STORIES: CommunityStory[] = [
  {
    id: 'story-mumbai-commute',
    persona: 'Illustrative Listener Profile · Daily Rail Commuter',
    city: 'Mumbai, Maharashtra',
    context: 'Western Line Commute & Evening Mixes',
    productUsed: 'boAt Rockerz 551ANC',
    productId: 'rockerz-551anc',
    quote:
      'Switching on Hybrid ANC on a packed evening train drops the noise floor immediately. Going an entire work week on one 100-hour charge changes how you travel.',
    focusMetric: '35dB Hybrid ANC · 100H Rated Stamina',
  },
  {
    id: 'story-bengaluru-creator',
    persona: 'Illustrative Listener Profile · Independent Video Editor',
    city: 'Bengaluru, Karnataka',
    context: 'Late-Night Cuts & Client Calls',
    productUsed: 'boAt Nirvana Ion ANC',
    productId: 'nirvana-ion-anc',
    quote:
      'Jumping from rough-cut playback to client standups feels effortless with in-ear detection and quad ENx mics—and 120 hours of case battery removes charger anxiety.',
    focusMetric: '120H Combined Case Battery · HiFi DSP',
  },
  {
    id: 'story-pune-gamer',
    persona: 'Illustrative Listener Profile · Competitive Mobile Gamer',
    city: 'Pune, Maharashtra',
    context: 'Squad Scrims & Campus Hustle',
    productUsed: 'boAt Airdopes 311 Pro',
    productId: 'airdopes-311-pro',
    quote:
      'With ~50ms BEAST Mode active, directional cues land right on time. Bluetooth v5.3 locks instantly as soon as the transparent lid flips open.',
    focusMetric: '~50ms BEAST Mode · BT v5.3',
  },
  {
    id: 'story-delhi-runner',
    persona: 'Illustrative Listener Profile · Morning Endurance Runner',
    city: 'New Delhi, NCR',
    context: 'Lodhi Gardens Track & Terrace Recovery',
    productUsed: 'boAt Lunar Call Pro',
    productId: 'lunar-call-pro',
    quote:
      'Checking splits and answering quick calls on the 600-nit round AMOLED screen mid-stride keeps morning runs uncluttered—rain or humidity.',
    focusMetric: '1.39" AMOLED · IP68 Rated',
  },
];

export function getVariantImage(product: BoatProduct, variantName?: string): string {
  if (!variantName) return product.image;
  return product.variants.find((v) => v.name === variantName)?.image ?? product.image;
}
