import { describe, expect, it } from 'vitest';
import shoppingList from '../../../data/shopping-list/shopping-list.json';
import shoppingListSchema from '../../../data/shopping-list/shopping-list.schema.json';
import storeIds from '../../../data/store-id.schema.json';
import type { ShoppingListData } from '../../data.generated';
import { dataSchema } from '../../test/dataSchema';

const validateSchema = dataSchema.compile<ShoppingListData>(shoppingListSchema);

function validate(data: unknown): boolean {
  if (!validateSchema(data)) return false;
  const storeIds = data.stores.map((store) => store.id);
  const productIds = data.stores.flatMap((store) => store.products.map((product) => product.id));
  return new Set(storeIds).size === storeIds.length && new Set(productIds).size === productIds.length;
}

describe('shopping-list.json', () => {
  it('matches the schema and has unique IDs', () => {
    expect(validate(shoppingList)).toBe(true);
  });

  it('covers every store available to ingredients', () => {
    expect(new Set(shoppingList.stores.map(({ id }) => id))).toEqual(new Set(storeIds.enum));
  });

  it('allows a shop with no products', () => {
    const data = structuredClone(shoppingList);
    data.stores[0].products = [];
    expect(validate(data)).toBe(true);
  });

  it.each(['id', 'name', 'quantity'] as const)('rejects a missing or blank product %s', (field) => {
    const missing = structuredClone(shoppingList);
    delete (missing.stores[0].products[0] as Partial<(typeof missing.stores)[number]['products'][number]>)[field];
    expect(validate(missing)).toBe(false);
    const blank = structuredClone(shoppingList);
    blank.stores[0].products[0][field] = ' ';
    expect(validate(blank)).toBe(false);
  });

  it('rejects unsupported and duplicate shop IDs', () => {
    const data = structuredClone(shoppingList);
    data.stores[0].id = 'otro';
    expect(validate(data)).toBe(false);
    data.stores[0].id = data.stores[1].id;
    expect(validate(data)).toBe(false);
  });

  it('rejects duplicate product IDs across shops', () => {
    const data = structuredClone(shoppingList);
    data.stores[1].products[0].id = data.stores[0].products[0].id;
    expect(validate(data)).toBe(false);
  });

  it('rejects a missing or blank revision', () => {
    const { revision: _revision, ...missing } = shoppingList;
    expect(validate(missing)).toBe(false);
    expect(validate({ ...shoppingList, revision: ' ' })).toBe(false);
  });
});
