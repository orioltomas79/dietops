export type StoreId = 'supermercado' | 'fruteria' | 'carniceria' | 'pescaderia' | 'panaderia';

export type Product = {
  id: string;
  name: string;
  quantity: string;
};

export type Store = {
  id: StoreId;
  name: string;
  description: string;
  products: readonly Product[];
};
