import { useCallback, useState } from 'react';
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
  const [expanded, setExpanded] = useState<ReadonlySet<StoreId>>(
    () => new Set(isCompact ? [] : storeIds),
  );

  const toggleStore = useCallback(
    (storeId: StoreId) => {
      setExpanded((current) => {
        const isOpen = current.has(storeId);
        if (isCompact) return new Set(isOpen ? [] : [storeId]);

        const next = new Set(current);
        if (isOpen) next.delete(storeId);
        else next.add(storeId);
        return next;
      });
    },
    [isCompact],
  );

  return { expanded, toggleStore };
}
