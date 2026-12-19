import { describe, expect, it } from 'vitest';
import shoppingList from '../../../data/shopping-list/shopping-list.json';
import shoppingListSchema from '../../../data/shopping-list/shopping-list.schema.json';
import storeIds from '../../../data/store-id.schema.json';
import type { MealOption, ShoppingListData } from '../../data.generated';
import { dataSchema } from '../../test/dataSchema';
import { describeMeal } from '../meal-plan/ingredients';
import { STORES } from './data/stores';
import { buildShoppingList, scheduledMeals } from './weeklyList';

const validateSchema = dataSchema.compile<ShoppingListData>(shoppingListSchema);

function validate(data: unknown): boolean {
  if (!validateSchema(data)) return false;
  const storeIds = data.stores.map((store) => store.id);
  return new Set(storeIds).size === storeIds.length;
}

describe('shopping-list.json', () => {
  it('matches the schema and has unique IDs', () => {
    expect(validate(shoppingList)).toBe(true);
  });

  it('covers every store available to ingredients', () => {
    expect(new Set(shoppingList.stores.map(({ id }) => id))).toEqual(new Set(storeIds.enum));
  });

  it('rejects manually maintained product lists', () => {
    const [first, ...rest] = shoppingList.stores;
    expect(validate({ ...shoppingList, stores: [{ ...first, products: [] }, ...rest] })).toBe(
      false,
    );
  });

  it('rejects unsupported and duplicate shop IDs', () => {
    const data = structuredClone(shoppingList);
    data.stores[0].id = 'otro';
    expect(validate(data)).toBe(false);
    data.stores[0].id = data.stores[1].id;
    expect(validate(data)).toBe(false);
  });

  it('rejects a missing or blank revision', () => {
    const { revision: _revision, ...missing } = shoppingList;
    expect(validate(missing)).toBe(false);
    expect(validate({ ...shoppingList, revision: ' ' })).toBe(false);
  });
});

describe('weekly shopping list', () => {
  const dish: MealOption = {
    id: 'test',
    title: 'Prueba',
    description: 'Kéfir ({kefir}), avena ({avena}) y aguacate ({aguacate}).',
    ingredients: { kefir: 250, avena: { min: 40, max: 50 }, aguacate: 0.5 },
  };

  it('adds ranges and fractions, groups by store and rounds packs after summing', () => {
    expect(describeMeal(dish)).toBe('Kéfir (250 g), avena (40-50 g) y aguacate (½ unidad).');
    const stores = buildShoppingList(STORES, [dish, dish, dish]);
    expect(stores.flatMap(({ products }) => products)).toHaveLength(3);
    expect(stores.find(({ id }) => id === 'supermercado')?.products).toEqual([
      { id: 'kefir', name: 'Kéfir', quantity: '750 g (6 uds. de 125 g; comprar 2 packs de 4)' },
    ]);
    expect(stores.find(({ id }) => id === 'fruteria')?.products).toEqual(
      expect.arrayContaining([
        { id: 'avena', name: 'Avena', quantity: '120-150 g' },
        { id: 'aguacate', name: 'Aguacate', quantity: '1½ uds. (comprar 2)' },
      ]),
    );
    expect(stores.find(({ id }) => id === 'pescaderia')?.products).toEqual([]);
  });

  it('recomputes products and totals when a scheduled meal changes', () => {
    const day = {
      breakfast: 'skyr-avena',
      lunch: 'salmon-arroz',
      afternoon: 'kefir-pera',
      dinner: 'crema-pollo',
    };
    const products = (breakfast: string) =>
      buildShoppingList(STORES, scheduledMeals([day, { ...day, breakfast }])).flatMap(
        (store) => store.products,
      );
    expect(products('skyr-avena').some(({ id }) => id === 'aguacate')).toBe(false);
    const changed = products('pan-aguacate');
    expect(changed.find(({ id }) => id === 'aguacate')?.quantity).toBe('½ ud. (comprar 1)');
    expect(changed.find(({ id }) => id === 'avena')?.quantity).toBe('40-50 g');
    expect(changed.find(({ id }) => id === 'pan-integral')?.quantity).toBe('6 tostadas');
    expect(changed.find(({ id }) => id === 'arroz-integral')?.quantity).toBe(
      '2 vasitos de microondas de 125 g',
    );
  });

  it('rejects broken references and invalid amounts', () => {
    const missing = { ...dish, description: '{missing}', ingredients: { missing: 1 } };
    expect(() => buildShoppingList(STORES, [missing])).toThrow('missing');
    expect(() => describeMeal(missing)).toThrow('missing');
    expect(() => describeMeal({ ...dish, description: '{avena}' })).toThrow('placeholders');
    expect(() => describeMeal({ ...dish, description: '{avena} {avena}' })).toThrow('repeated');
    expect(() =>
      describeMeal({ ...dish, ingredients: { ...dish.ingredients, avena: { min: 20, max: 10 } } }),
    ).toThrow('invalid amount');
    expect(() => buildShoppingList([], [dish])).toThrow('missing store');
  });
});
