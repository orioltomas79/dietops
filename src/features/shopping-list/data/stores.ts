import diet from '../../../../data/diet.json';
import shoppingList from '../../../../data/shopping-list/shopping-list.json';
import storeIds from '../../../../data/store-id.schema.json';
import type { StoreId } from '../types';
import { buildShoppingList, scheduledMeals } from '../weeklyList';

function isStoreId(id: string): id is StoreId {
  return storeIds.enum.includes(id);
}

const stores = shoppingList.stores.map(({ id, ...store }) => {
  if (!isStoreId(id)) throw new Error(`Unknown store ID "${id}"`);
  return { id, ...store };
});
export const STORES = buildShoppingList(stores, scheduledMeals(Object.values(diet.days)));
export const SHOPPING_LIST_REVISION = shoppingList.revision;
export const TOTAL_PRODUCTS = STORES.reduce((total, store) => total + store.products.length, 0);
