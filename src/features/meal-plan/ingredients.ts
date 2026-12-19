import catalog from '../../../data/meal-options/ingredients.json';
import storeIds from '../../../data/store-id.schema.json';
import type {
  Ingredient,
  IngredientUnit,
  MealAmount,
  MealOption,
  Packaging,
} from '../../data.generated';

export type RecipeIngredient = Pick<
  Ingredient,
  'id' | 'name' | 'unit' | 'storeId' | 'portion' | 'packaging'
>;

const units = {
  g: ['g', 'g'],
  unidad: ['unidad', 'unidades'],
  diente: ['diente', 'dientes'],
  tostada: ['tostada', 'tostadas'],
  vasito: ['vasito', 'vasitos'],
} satisfies Record<IngredientUnit, string[]>;

// JSON imports widen string enums. Narrow the fields used by recipes at the boundary.
type IngredientInput = Pick<Ingredient, 'id' | 'name' | 'portion'> & {
  unit: string;
  storeId: string;
  packaging?: Omit<Packaging, 'kind'> & { kind: string };
};

export function indexIngredients(items: readonly IngredientInput[]) {
  const index = new Map<string, RecipeIngredient>();
  for (const item of items) {
    const { id } = item;
    if (index.has(id)) throw new Error(`Duplicate ingredient "${id}"`);
    if (!isRecipeIngredient(item)) throw new Error(`Invalid unit, store or packaging for "${id}"`);
    index.set(id, item);
  }
  return index;
}

function isRecipeIngredient(item: IngredientInput): item is RecipeIngredient {
  const { unit, storeId, portion, packaging } = item;
  return (
    Object.hasOwn(units, unit) &&
    storeIds.enum.includes(storeId) &&
    (unit !== 'vasito' || typeof portion?.grams === 'number') &&
    (!packaging || (unit === 'g' && ['unidad', 'porción', 'pote'].includes(packaging.kind)))
  );
}

export const ingredients: ReadonlyMap<string, RecipeIngredient> = indexIngredients(
  catalog.ingredients,
);

export function bounds(amount: MealAmount) {
  return typeof amount === 'number' ? { min: amount, max: amount } : amount;
}

export function resolveIngredient(dish: MealOption, id: string) {
  const ingredient = ingredients.get(id);
  if (!ingredient || !Object.hasOwn(dish.ingredients, id)) {
    throw new Error(`${dish.id}: unknown ingredient "${id}"`);
  }
  const { min, max } = bounds(dish.ingredients[id]);
  if (min <= 0 || min > max) throw new Error(`${dish.id}: invalid amount for "${id}"`);
  return { ingredient, min, max };
}

function formatNumber(value: number) {
  if (value % 1 === 0.5) return `${Math.floor(value) || ''}½`;
  return String(value).replace('.', ',');
}

export function formatAmount(ingredient: RecipeIngredient, amount: MealAmount, shopping = false) {
  const { min, max } = bounds(amount);
  const value = min === max ? formatNumber(min) : `${formatNumber(min)}-${formatNumber(max)}`;
  const plural = max > 1;
  let label = units[ingredient.unit][plural ? 1 : 0];
  if (ingredient.unit === 'vasito') {
    label += `${shopping ? ' de microondas' : ''} de ${ingredient.portion?.grams} g`;
  }
  if (shopping && ingredient.unit === 'unidad') label = plural ? 'uds.' : 'ud.';
  return `${value} ${label}`;
}

export function describeMeal(dish: MealOption) {
  const remaining = new Set(Object.keys(dish.ingredients));
  const text = dish.description.replace(/\{([^{}]+)\}/g, (_, id: string) => {
    const { ingredient, min, max } = resolveIngredient(dish, id);
    if (!remaining.delete(id)) throw new Error(`${dish.id}: repeated ingredient "${id}"`);
    return formatAmount(ingredient, { min, max });
  });
  if (remaining.size || /[{}]/.test(text)) {
    throw new Error(`${dish.id}: check description placeholders for ${[...remaining].join(', ')}`);
  }
  return text;
}
