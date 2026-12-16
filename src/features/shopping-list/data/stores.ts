import shoppingList from './shopping-list.json';
import type { Store } from '../types';

export const STORES: readonly Store[] = shoppingList.stores as Store[];
export const SHOPPING_LIST_REVISION = shoppingList.revision;
export const TOTAL_PRODUCTS = STORES.reduce((total, store) => total + store.products.length, 0);
