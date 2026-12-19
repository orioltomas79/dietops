import { useCallback, useMemo } from 'react';
import { useLocalStorageState } from '../../../hooks/useLocalStorageState';
import { SHOPPING_LIST_REVISION, STORES } from '../data/stores';

export const SHOPPING_LIST_STORAGE_KEY = 'mi-dieta-shopping-list';

type StoredShoppingList = {
  revision: string;
  productIds: string[];
};

const availableProductIds = new Set(
  STORES.flatMap((store) => store.products.map((product) => product.id)),
);

function decodeShoppingList(value: unknown): StoredShoppingList | undefined {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('revision' in value) ||
    !('productIds' in value)
  ) {
    return undefined;
  }
  const { revision, productIds } = value;
  if (
    revision !== SHOPPING_LIST_REVISION ||
    !Array.isArray(productIds) ||
    !productIds.every((id) => typeof id === 'string') ||
    new Set(productIds).size !== productIds.length
  ) {
    return undefined;
  }
  // A menu change can remove one ingredient without invalidating the rest of the list.
  return { revision, productIds: productIds.filter((id) => availableProductIds.has(id)) };
}

export type ShoppingList = {
  /** Ids of the products the user marked as "to buy". */
  toBuy: ReadonlySet<string>;
  toggleProduct: (productId: string) => void;
};

export function useShoppingList(): ShoppingList {
  const [savedList, setSavedList] = useLocalStorageState<StoredShoppingList>(
    SHOPPING_LIST_STORAGE_KEY,
    { revision: SHOPPING_LIST_REVISION, productIds: [] },
    decodeShoppingList,
  );

  const toBuy = useMemo(() => new Set(savedList.productIds), [savedList.productIds]);

  const toggleProduct = useCallback(
    (productId: string) => {
      setSavedList((current) => ({
        ...current,
        productIds: current.productIds.includes(productId)
          ? current.productIds.filter((id) => id !== productId)
          : [...current.productIds, productId],
      }));
    },
    [setSavedList],
  );

  return { toBuy, toggleProduct };
}
