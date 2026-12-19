import type { Day, MealAmount, MealOption, Packaging, StoreInfo } from '../../data.generated';
import { isMealType, scheduledOption } from '../meal-plan/catalogs';
import {
  formatAmount,
  ingredients,
  resolveIngredient,
  type RecipeIngredient,
} from '../meal-plan/ingredients';
import type { Store } from './types';

function packageLabel({ grams, kind, ml, perPack }: Packaging, required: number) {
  const count = Math.ceil(required / grams);
  const labels = {
    unidad: count === 1 ? 'ud.' : 'uds.',
    porción: count === 1 ? 'porción' : 'porciones',
    pote: count === 1 ? 'pote' : 'potes',
  };
  const size = ml ? `${ml} ml` : `${grams} g`;
  let label = `${ml ? 'aprox. ' : ''}${count} ${labels[kind]} de ${size}`;
  if (perPack) {
    const packs = Math.ceil(count / perPack);
    label += `; comprar ${packs} ${packs === 1 ? 'pack' : 'packs'} de ${perPack}`;
  }
  return label;
}

type Total = Exclude<MealAmount, number>;

function shoppingQuantity(ingredient: RecipeIngredient, amount: Total) {
  const quantity = formatAmount(ingredient, amount, true);
  const { max } = amount;
  if (ingredient.packaging) return `${quantity} (${packageLabel(ingredient.packaging, max)})`;
  if (ingredient.unit === 'unidad' && !Number.isInteger(max)) {
    return `${quantity} (comprar ${Math.ceil(max)})`;
  }
  return quantity;
}

export function scheduledMeals(days: readonly Day[]) {
  return days.flatMap((day) =>
    Object.keys(day).map((type) => {
      if (!isMealType(type)) throw new Error(`Unknown meal type "${type}"`);
      return scheduledOption(day, type);
    }),
  );
}

export function buildShoppingList(
  stores: readonly StoreInfo[],
  meals: readonly MealOption[],
): Store[] {
  const totals = new Map<string, Total>();
  for (const dish of meals) {
    for (const id of Object.keys(dish.ingredients)) {
      const { min, max } = resolveIngredient(dish, id);
      const sum = totals.get(id) ?? { min: 0, max: 0 };
      totals.set(id, { min: sum.min + min, max: sum.max + max });
    }
  }

  const result: Store[] = stores.map((store) => ({ ...store, products: [] }));
  const byStore = new Map(result.map((store) => [store.id, store.products]));
  for (const ingredient of ingredients.values()) {
    const { id, name, storeId } = ingredient;
    const total = totals.get(id);
    if (!total) continue;
    const products = byStore.get(storeId);
    if (!products) throw new Error(`${id}: missing store "${storeId}"`);
    products.push({
      id,
      name: name[0].toUpperCase() + name.slice(1),
      quantity: shoppingQuantity(ingredient, total),
    });
  }
  return result;
}
