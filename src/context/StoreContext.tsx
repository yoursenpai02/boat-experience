import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { BOAT_CATALOG, type BoatProduct } from '../data/catalog';
import {
  addItemToBag,
  BAG_STORAGE_KEY,
  type BagItem,
  calculateBagTotals,
  deserializeBag,
  LEGACY_BAG_STORAGE_KEY,
  removeBagItem,
  serializeBag,
  updateBagQuantity,
} from '../utils/audioLogic';

interface StoreContextValue {
  bag: BagItem[];
  bagCount: number;
  bagSubtotal: number;
  bagMrpTotal: number;
  bagSavings: number;
  compareIds: string[];
  isBagOpen: boolean;
  isCompareOpen: boolean;
  modalState: { product: BoatProduct | null; variantIdx: number };
  lastAddedToast: string | null;
  setBagOpen: (open: boolean) => void;
  setCompareOpen: (open: boolean) => void;
  openProductModal: (productOrId: BoatProduct | string, variantIdx?: number) => void;
  closeProductModal: () => void;
  addToBag: (productOrId: BoatProduct | string, variantIdx?: number, openDrawer?: boolean) => void;
  updateBagQty: (productId: string, variantName: string, delta: number) => void;
  removeFromBag: (productId: string, variantName: string) => void;
  clearBag: () => void;
  toggleCompare: (productId: string) => void;
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
}

const COMPARE_STORAGE_KEY = 'boat_engineered_compare_v1';
const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const validIds = useMemo(() => new Set(BOAT_CATALOG.map((p) => p.id)), []);

  const [bag, setBag] = useState<BagItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const currentRaw = window.localStorage.getItem(BAG_STORAGE_KEY);
      if (currentRaw) return deserializeBag(currentRaw, validIds);
      const legacyRaw = window.localStorage.getItem(LEGACY_BAG_STORAGE_KEY);
      if (legacyRaw) return deserializeBag(legacyRaw, validIds);
      return [];
    } catch {
      return [];
    }
  });

  const [compareIds, setCompareIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id)).slice(0, 3)
        : [];
    } catch {
      return [];
    }
  });

  const [isBagOpen, setBagOpen] = useState(false);
  const [isCompareOpen, setCompareOpen] = useState(false);
  const [modalState, setModalState] = useState<{ product: BoatProduct | null; variantIdx: number }>({
    product: null,
    variantIdx: 0,
  });
  const [lastAddedToast, setLastAddedToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, serializeBag(bag));
    } catch {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }, [bag]);

  useEffect(() => {
    try {
      window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(compareIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [compareIds]);

  useEffect(() => {
    if (!lastAddedToast) return;
    const id = window.setTimeout(() => setLastAddedToast(null), 2400);
    return () => window.clearTimeout(id);
  }, [lastAddedToast]);

  const openProductModal = useCallback((productOrId: BoatProduct | string, variantIdx = 0) => {
    const product =
      typeof productOrId === 'string'
        ? BOAT_CATALOG.find((p) => p.id === productOrId) ?? null
        : productOrId;
    if (product) {
      setModalState({ product, variantIdx });
    }
  }, []);

  const closeProductModal = useCallback(() => {
    setModalState({ product: null, variantIdx: 0 });
  }, []);

  const addToBag = useCallback(
    (productOrId: BoatProduct | string, variantIdx = 0, openDrawer = false) => {
      const product =
        typeof productOrId === 'string'
          ? BOAT_CATALOG.find((p) => p.id === productOrId)
          : productOrId;
      if (!product) return;

      const chosenVariant = product.variants[variantIdx] ?? product.variants[0];
      setBag((prev) => addItemToBag(prev, product.id, chosenVariant.name, chosenVariant.hex));
      setLastAddedToast(`${product.name} (${chosenVariant.name}) added to bag`);
      if (openDrawer) setBagOpen(true);
    },
    []
  );

  const updateBagQty = useCallback((productId: string, variantName: string, delta: number) => {
    setBag((prev) => updateBagQuantity(prev, productId, variantName, delta));
  }, []);

  const removeFromBag = useCallback((productId: string, variantName: string) => {
    setBag((prev) => removeBagItem(prev, productId, variantName));
  }, []);

  const clearBag = useCallback(() => setBag([]), []);

  const toggleCompare = useCallback((productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId);
      if (prev.length >= 3) return [...prev.slice(1), productId];
      return [...prev, productId];
    });
  }, []);

  const removeFromCompare = useCallback((productId: string) => {
    setCompareIds((prev) => prev.filter((id) => id !== productId));
  }, []);

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const totals = useMemo(() => calculateBagTotals(bag, BOAT_CATALOG), [bag]);

  return (
    <StoreContext.Provider
      value={{
        bag,
        bagCount: totals.totalItems,
        bagSubtotal: totals.subtotalINR,
        bagMrpTotal: totals.totalMrpINR,
        bagSavings: totals.savingsINR,
        compareIds,
        isBagOpen,
        isCompareOpen,
        modalState,
        lastAddedToast,
        setBagOpen,
        setCompareOpen,
        openProductModal,
        closeProductModal,
        addToBag,
        updateBagQty,
        removeFromBag,
        clearBag,
        toggleCompare,
        removeFromCompare,
        clearCompare,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
