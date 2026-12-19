import { useState } from 'react';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import type { StoreId } from '../types';

// Keep in sync with the 800px breakpoint in the CSS modules.
export const COMPACT_LAYOUT_QUERY = '(max-width: 800px)';

/**
 * Open/closed state of the store cards.
 * Wide screens: all open at start, each card toggles on its own.
 * Compact screens: all closed at start, only one card open at a time.
 */
export function useStoreAccordion(storeIds: readonly StoreId[]) {
  const isCompact = useMediaQuery(COMPACT_LAYOUT_QUERY);
  // Keep each layout's selection when resizing or rotating the screen.
  const [wide, setWide] = useState(() => new Set(storeIds));
  const [compact, setCompact] = useState<StoreId | null>(null);

  function toggleStore(storeId: StoreId) {
    if (isCompact) {
      setCompact((current) => (current === storeId ? null : storeId));
      return;
    }

    setWide((current) => {
      const next = new Set(current);
      if (next.has(storeId)) next.delete(storeId);
      else next.add(storeId);
      return next;
    });
  }

  const expanded = isCompact ? new Set(compact ? [compact] : []) : wide;
  return { expanded, toggleStore };
}
