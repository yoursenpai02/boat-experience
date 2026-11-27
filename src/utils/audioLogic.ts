import {
  type BoatProduct,
  type FinderBudget,
  type FinderPurpose,
  type ProductCategory,
} from '../data/catalog';

export interface BagItem {
  productId: string;
  variantName: string;
  variantHex: string;
  quantity: number;
}

export interface ProductRecommendation {
  product: BoatProduct;
  reason: string;
  matchScore: number;
  exactBudgetMatch: boolean;
}

export interface AcousticMetrics {
  bassWeight: number;
  vocalClarity: number;
  brilliance: number;
  peakBandIndex: number;
  energyLevel: number;
}

export const BAG_STORAGE_KEY = 'boat_engineered_bag_v1';
export const LEGACY_BAG_STORAGE_KEY = 'boat_frequency_bag_v1';

/**
 * Formats an integer INR amount using Indian digit grouping (e.g., ₹2,499 or ₹1,25,000).
 */
export function formatINR(amount: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function filterProductsByCategory(
  products: BoatProduct[],
  category: ProductCategory | 'All'
): BoatProduct[] {
  if (category === 'All') {
    return products;
  }
  return products.filter((item) => item.category === category);
}

export function matchesBudget(priceINR: number, budget: FinderBudget): boolean {
  switch (budget) {
    case 'under-1500':
      return priceINR <= 1500;
    case '1500-2500':
      return priceINR > 1500 && priceINR <= 2500;
    case 'above-2500':
      return priceINR > 2500;
  }
}

export function getBudgetLabel(budget: FinderBudget): string {
  switch (budget) {
    case 'under-1500':
      return 'Under ₹1,500';
    case '1500-2500':
      return '₹1,500 – ₹2,500';
    case 'above-2500':
      return 'Above ₹2,500';
  }
}

/**
 * Deterministically ranks catalog products by purpose, category preference, and INR budget.
 * Backward compatible when category is omitted or 'All'; always returns up to 3 tailored matches.
 */
export function recommendProducts(
  products: BoatProduct[],
  purpose: FinderPurpose,
  budget: FinderBudget,
  category: ProductCategory | 'All' = 'All'
): ProductRecommendation[] {
  const pool =
    category === 'All'
      ? products
      : products.filter((item) => item.category === category);
  const candidates = pool.length > 0 ? pool : products;

  const scored = candidates.map((product) => {
    const purposeIndex = product.purposes.indexOf(purpose);
    const matchesPurpose = purposeIndex !== -1;
    const exactBudget = matchesBudget(product.priceINR, budget);

    let score = 0;
    if (matchesPurpose) {
      score += 60 - purposeIndex * 8;
    }
    if (category !== 'All' && product.category === category) {
      score += 20;
    }
    if (exactBudget) {
      score += 40;
    } else {
      const targetMid =
        budget === 'under-1500' ? 1300 : budget === '1500-2500' ? 2100 : 3200;
      const distance = Math.abs(product.priceINR - targetMid);
      score += Math.max(0, 20 - Math.floor(distance / 200));
    }

    const baseReason =
      product.purposeReasons[purpose] ??
      `${product.highlightMetric} ${product.highlightLabel.toLowerCase()} engineered for versatile ${purpose.toLowerCase()} sessions.`;

    const reason = exactBudget
      ? baseReason
      : `${baseReason} Closest acoustic fit near your ${getBudgetLabel(budget)} bracket.`;

    return {
      product,
      reason,
      matchScore: score,
      exactBudgetMatch: exactBudget,
    };
  });

  scored.sort((a, b) => {
    if (b.matchScore !== a.matchScore) {
      return b.matchScore - a.matchScore;
    }
    return a.product.priceINR - b.product.priceINR;
  });

  return scored.slice(0, 3);
}

/**
 * Computes a normalized harmonic wave value for the 5-band Sound Lab canvas.
 */
export function computeWaveAmplitude(
  xNorm: number,
  time: number,
  gains: readonly number[],
  layerPhase = 0
): number {
  const safeGains = gains.length === 5 ? gains : [0, 0, 0, 0, 0];
  const envelope = Math.sin(Math.PI * Math.min(1, Math.max(0, xNorm)));

  const bandFreqs = [1.8, 3.4, 6.2, 10.5, 16.0];
  const bandSpeeds = [1.1, 1.45, 1.9, 2.5, 3.1];
  const bandWeights = [0.36, 0.25, 0.2, 0.12, 0.08];

  let sum = 0;
  for (let i = 0; i < 5; i++) {
    const normalizedGain = (safeGains[i] + 12) / 24;
    const amplitude = (0.28 + normalizedGain * 1.15) * bandWeights[i];
    const angle =
      xNorm * Math.PI * 2 * bandFreqs[i] -
      time * bandSpeeds[i] +
      layerPhase * (i + 1) * 0.45;
    sum += Math.sin(angle) * amplitude;
  }

  const value = sum * Math.pow(envelope, 0.72);
  return Math.abs(value) < 1e-12 ? 0 : value;
}

export function calculateAcousticMetrics(gains: readonly number[]): AcousticMetrics {
  const g = gains.length === 5 ? gains : [0, 0, 0, 0, 0];
  const bassWeight = Math.round(((g[0] * 0.65 + g[1] * 0.35 + 12) / 24) * 100);
  const vocalClarity = Math.round(((g[2] * 0.7 + g[3] * 0.3 + 12) / 24) * 100);
  const brilliance = Math.round(((g[3] * 0.4 + g[4] * 0.6 + 12) / 24) * 100);

  let peakBandIndex = 0;
  for (let i = 1; i < 5; i++) {
    if (g[i] > g[peakBandIndex]) {
      peakBandIndex = i;
    }
  }

  const avgNormalized =
    g.reduce((acc, val) => acc + (val + 12) / 24, 0) / g.length;

  return {
    bassWeight: Math.min(100, Math.max(0, bassWeight)),
    vocalClarity: Math.min(100, Math.max(0, vocalClarity)),
    brilliance: Math.min(100, Math.max(0, brilliance)),
    peakBandIndex,
    energyLevel: Math.round(avgNormalized * 100),
  };
}

export function addItemToBag(
  items: BagItem[],
  productId: string,
  variantName: string,
  variantHex: string
): BagItem[] {
  const existingIdx = items.findIndex(
    (item) => item.productId === productId && item.variantName === variantName
  );
  if (existingIdx !== -1) {
    return items.map((item, idx) =>
      idx === existingIdx
        ? { ...item, quantity: Math.min(10, item.quantity + 1) }
        : item
    );
  }
  return [...items, { productId, variantName, variantHex, quantity: 1 }];
}

export function updateBagQuantity(
  items: BagItem[],
  productId: string,
  variantName: string,
  delta: number
): BagItem[] {
  return items
    .map((item) => {
      if (item.productId === productId && item.variantName === variantName) {
        return { ...item, quantity: Math.min(10, item.quantity + delta) };
      }
      return item;
    })
    .filter((item) => item.quantity > 0);
}

export function removeBagItem(
  items: BagItem[],
  productId: string,
  variantName: string
): BagItem[] {
  return items.filter(
    (item) => !(item.productId === productId && item.variantName === variantName)
  );
}

export function calculateBagTotals(
  items: BagItem[],
  products: BoatProduct[]
): {
  totalItems: number;
  subtotalINR: number;
  totalMrpINR: number;
  savingsINR: number;
} {
  const byId = new Map(products.map((p) => [p.id, p]));
  let totalItems = 0;
  let subtotalINR = 0;
  let totalMrpINR = 0;

  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product || item.quantity <= 0) continue;
    totalItems += item.quantity;
    subtotalINR += product.priceINR * item.quantity;
    totalMrpINR += product.mrpINR * item.quantity;
  }

  return {
    totalItems,
    subtotalINR,
    totalMrpINR,
    savingsINR: Math.max(0, totalMrpINR - subtotalINR),
  };
}

export function serializeBag(items: BagItem[]): string {
  return JSON.stringify(items);
}

export function deserializeBag(raw: string | null, validIds: Set<string>): BagItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is BagItem =>
          typeof entry === 'object' &&
          entry !== null &&
          typeof entry.productId === 'string' &&
          validIds.has(entry.productId) &&
          typeof entry.variantName === 'string' &&
          typeof entry.variantHex === 'string' &&
          typeof entry.quantity === 'number' &&
          Number.isFinite(entry.quantity) &&
          entry.quantity > 0
      )
      .map((entry) => ({
        ...entry,
        quantity: Math.min(10, Math.floor(entry.quantity)),
      }));
  } catch {
    return [];
  }
}
