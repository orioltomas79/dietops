import type { Ingredient, StoreInfo } from '../../data.generated';

export type { StoreId } from '../../data.generated';
export type Product = Pick<Ingredient, 'id' | 'name'> & { quantity: string };
export type Store = StoreInfo & { products: Product[] };
