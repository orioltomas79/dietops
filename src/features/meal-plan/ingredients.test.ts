import Ajv from 'ajv';
import { describe, expect, it } from 'vitest';
import ingredients from '../../../data/meal-options/ingredients.json';
import ingredientsSchema from '../../../data/meal-options/ingredients.schema.json';

type RangeOrNumber = number | { min: number; max: number };

type SubIngredient = {
  name: string;
  percentage?: RangeOrNumber;
  subIngredients?: SubIngredient[];
};

type IngredientData = {
  ingredients: {
    name: string;
    storeId: string;
    portion?: { label: string; grams: RangeOrNumber };
    subIngredients?: SubIngredient[];
    composition?: { name: string; unit: string; amount: RangeOrNumber }[];
  }[];
};

const validateSchema = new Ajv({ allErrors: true }).compile<IngredientData>(ingredientsSchema);

function isOrderedRange(value: RangeOrNumber | undefined): boolean {
  return value === undefined || typeof value === 'number' || value.min <= value.max;
}

function areSubIngredientsValid(items: SubIngredient[] | undefined): boolean {
  return (items ?? []).every(
    ({ percentage, subIngredients }) =>
      isOrderedRange(percentage) && areSubIngredientsValid(subIngredients),
  );
}

function validate(data: unknown): boolean {
  return (
    validateSchema(data) &&
    data.ingredients.every(
      (ingredient) =>
        isOrderedRange(ingredient.portion?.grams) &&
        (ingredient.composition ?? []).every(({ amount }) => isOrderedRange(amount)) &&
        areSubIngredientsValid(ingredient.subIngredients),
    )
  );
}

describe('ingredients.json', () => {
  it('matches the ingredient schema', () => {
    const valid = validate(ingredients);

    expect(
      valid,
      validateSchema.errors
        ? new Ajv().errorsText(validateSchema.errors)
        : 'A composition or subIngredient range has min greater than max',
    ).toBe(true);
  });

  it('accepts shop assignments, optional sub-ingredients, and composition with values and ranges', () => {
    expect(
      validate({
        ingredients: [
          { name: 'patata', storeId: 'fruteria' },
          { name: 'manzana', storeId: 'fruteria', subIngredients: [], composition: [] },
          {
            name: 'lentejas cocidas',
            storeId: 'fruteria',
            portion: { label: '1 ración', grams: { min: 150, max: 200 } },
            subIngredients: [
              { name: 'lentejas', percentage: 98 },
              { name: 'agua', percentage: { min: 1.5, max: 2 } },
              { name: 'sal' },
            ],
            composition: [
              { name: 'energía', amount: 152, unit: 'kcal' },
              { name: 'valor energético', amount: 636, unit: 'kJ' },
              { name: 'proteínas', amount: { min: 3.5, max: 4.5 }, unit: 'g' },
              { name: 'calcio', amount: 120, unit: 'mg' },
              { name: 'vitamina', amount: { min: 0, max: 0 }, unit: 'µg' },
            ],
          },
        ],
      }),
    ).toBe(true);
  });

  it.each([
    {},
    { ingredients: [] },
    { ingredients: [''] },
    { ingredients: [' \t\n'] },
    { ingredients: [42] },
    { ingredients: ['patata'] },
    { ingredients: [{ name: ' ', storeId: 'fruteria' }] },
    { ingredients: [{ storeId: 'fruteria', composition: [] }] },
    { ingredients: [{ name: 'yogur' }] },
    { ingredients: [{ name: 'yogur', storeId: 'otro' }] },
    { ingredients: [{ name: 'yogur', storeId: 'supermercado', composition: [{ name: ' ', amount: 1, unit: 'g' }] }] },
    { ingredients: [{ name: 'yogur', storeId: 'supermercado', composition: [{ name: 'proteínas', amount: 1, unit: '%' }] }] },
    { ingredients: [{ name: 'yogur', storeId: 'supermercado', composition: [{ name: 'proteínas', amount: -1, unit: 'g' }] }] },
    { ingredients: [{ name: 'yogur', storeId: 'supermercado', composition: [{ name: 'proteínas', amount: { min: -1, max: 2 }, unit: 'g' }] }] },
    { ingredients: [{ name: 'yogur', storeId: 'supermercado', composition: [{ name: 'proteínas', amount: { min: 1 }, unit: 'g' }] }] },
    { ingredients: [{ name: 'yogur', storeId: 'supermercado', composition: [{ name: 'proteínas', amount: { max: 2 }, unit: 'g' }] }] },
    { ingredients: [{ name: 'yogur', storeId: 'supermercado', composition: [{ name: 'proteínas', amount: { min: 2, max: 1 }, unit: 'g' }] }] },
    { ingredients: [{ name: 'lentejas', storeId: 'fruteria', subIngredients: [{ name: ' ' }] }] },
    { ingredients: [{ name: 'lentejas', storeId: 'fruteria', subIngredients: [{ name: 'agua', percentage: -1 }] }] },
    { ingredients: [{ name: 'lentejas', storeId: 'fruteria', subIngredients: [{ name: 'agua', percentage: 101 }] }] },
    { ingredients: [{ name: 'lentejas', storeId: 'fruteria', subIngredients: [{ name: 'agua', percentage: { min: 10, max: 5 } }] }] },
    { ingredients: [{ name: 'lentejas', storeId: 'fruteria', subIngredients: [{ name: 'agua', percentage: { min: 0, max: 101 } }] }] },
    {
      ingredients: [
        {
          name: 'crema de verduras',
          storeId: 'fruteria',
          subIngredients: [
            { name: 'verduras', percentage: 62, subIngredients: [{ name: 'calabacín', percentage: { min: 20, max: 10 } }] },
          ],
        },
      ],
    },
    { ingredients: [{ name: 'pan integral', storeId: 'supermercado', portion: { label: ' ', grams: 13 } }] },
    { ingredients: [{ name: 'pan integral', storeId: 'supermercado', portion: { label: '1 tostada', grams: 0 } }] },
    { ingredients: [{ name: 'pan integral', storeId: 'supermercado', portion: { label: '1 tostada', grams: { min: 20, max: 10 } } }] },
  ])('rejects invalid ingredient data %#', (data) => {
    expect(validate(data)).toBe(false);
  });
});
