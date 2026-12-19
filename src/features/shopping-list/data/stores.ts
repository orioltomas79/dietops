import shoppingList from '../../../../data/shopping-list/shopping-list.json';
import storeIds from '../../../../data/store-id.schema.json';
import type { Store, StoreId } from '../types';

function isStoreId(id: string): id is StoreId {
  return storeIds.enum.includes(id);
}

export const STORES: readonly Store[] = shoppingList.stores.map(({ id, ...store }) => {
  if (!isStoreId(id)) throw new Error(`Unknown store ID "${id}"`);
  return { id, ...store };
});
export const SHOPPING_LIST_REVISION = shoppingList.revision;
export const TOTAL_PRODUCTS = STORES.reduce((total, store) => total + store.products.length, 0);
