import { useCallback, useMemo } from 'react';
import { useLocalStorageState } from '../../../hooks/useLocalStorageState';
import { SHOPPING_LIST_REVISION, STORES } from '../data/stores';

export const SHOPPING_LIST_STORAGE_KEY = 'mi-dieta-shopping-list';

type StoredShoppingList = {
  revision: string;
  productIds: string[];
};

const availableProductIds = new Set(STORES.flatMap((store) => store.products.map((product) => product.id)));

const isCurrentShoppingList = (value: unknown): value is StoredShoppingList => {
  if (typeof value !== 'object' || value === null || !('revision' in value) || !('productIds' in value)) {
    return false;
  }
  const { revision, productIds } = value;
  return (
    revision === SHOPPING_LIST_REVISION &&
    Array.isArray(productIds) &&
    productIds.every((id) => typeof id === 'string' && availableProductIds.has(id)) &&
    new Set(productIds).size === productIds.length
  );
};

export type ShoppingList = {
  /** Ids of the products the user marked as "to buy". */
  toBuy: ReadonlySet<string>;
  toggleProduct: (productId: string) => void;
};

export function useShoppingList(): ShoppingList {
  const [savedList, setSavedList] = useLocalStorageState<StoredShoppingList>(
    SHOPPING_LIST_STORAGE_KEY,
    { revision: SHOPPING_LIST_REVISION, productIds: [] },
    isCurrentShoppingList,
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
