import { describe, expect, it } from 'vitest';
import ingredients from '../../../data/meal-options/ingredients.json';
import ingredientsSchema from '../../../data/meal-options/ingredients.schema.json';
import type { IngredientData, Portion, SubIngredient } from '../../data.generated';
import { dataSchema } from '../../test/dataSchema';
import { indexIngredients } from './ingredients';

const validateSchema = dataSchema.compile<IngredientData>(ingredientsSchema);

function isOrderedRange(value: Portion['grams'] | undefined): boolean {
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
  const base = { id: 'yogur', unit: 'g' };
  const sample = { ...base, name: 'yogur', storeId: 'supermercado' };

  it('rejects duplicate IDs, missing IDs and unsupported units', () => {
    expect(() => indexIngredients([sample, sample])).toThrow('Duplicate ingredient');
    expect(validate({ ingredients: [{ name: 'yogur', storeId: 'supermercado', unit: 'g' }] })).toBe(
      false,
    );
    expect(validate({ ingredients: [{ ...sample, unit: 'invalid' }] })).toBe(false);
  });

  it('matches the ingredient schema', () => {
    const valid = validate(ingredients);

    expect(
      valid,
      validateSchema.errors
        ? dataSchema.errorsText(validateSchema.errors)
        : 'A composition or subIngredient range has min greater than max',
    ).toBe(true);
  });

  it('accepts shop assignments, optional sub-ingredients, and composition with values and ranges', () => {
    expect(
      validate({
        ingredients: [
          { id: 'patata', unit: 'g', name: 'patata', storeId: 'fruteria' },
          {
            id: 'manzana',
            unit: 'unidad',
            name: 'manzana',
            storeId: 'fruteria',
            subIngredients: [],
            composition: [],
          },
          {
            id: 'lentejas-cocidas',
            unit: 'g',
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
    { ingredients: [{ ...base, name: ' ', storeId: 'fruteria' }] },
    { ingredients: [{ ...base, storeId: 'fruteria', composition: [] }] },
    { ingredients: [{ ...base, name: 'yogur' }] },
    { ingredients: [{ ...base, name: 'yogur', storeId: 'otro' }] },
    { ingredients: [{ ...sample, composition: [{ name: ' ', amount: 1, unit: 'g' }] }] },
    { ingredients: [{ ...sample, composition: [{ name: 'proteínas', amount: 1, unit: '%' }] }] },
    { ingredients: [{ ...sample, composition: [{ name: 'proteínas', amount: -1, unit: 'g' }] }] },
    {
      ingredients: [
        { ...sample, composition: [{ name: 'proteínas', amount: { min: -1, max: 2 }, unit: 'g' }] },
      ],
    },
    {
      ingredients: [
        { ...sample, composition: [{ name: 'proteínas', amount: { min: 1 }, unit: 'g' }] },
      ],
    },
    {
      ingredients: [
        { ...sample, composition: [{ name: 'proteínas', amount: { max: 2 }, unit: 'g' }] },
      ],
    },
    {
      ingredients: [
        { ...sample, composition: [{ name: 'proteínas', amount: { min: 2, max: 1 }, unit: 'g' }] },
      ],
    },
    {
      ingredients: [
        { ...base, name: 'lentejas', storeId: 'fruteria', subIngredients: [{ name: ' ' }] },
      ],
    },
    {
      ingredients: [
        {
          ...base,
          name: 'lentejas',
          storeId: 'fruteria',
          subIngredients: [{ name: 'agua', percentage: -1 }],
        },
      ],
    },
    {
      ingredients: [
        {
          ...base,
          name: 'lentejas',
          storeId: 'fruteria',
          subIngredients: [{ name: 'agua', percentage: 101 }],
        },
      ],
    },
    {
      ingredients: [
        {
          ...base,
          name: 'lentejas',
          storeId: 'fruteria',
          subIngredients: [{ name: 'agua', percentage: { min: 10, max: 5 } }],
        },
      ],
    },
    {
      ingredients: [
        {
          ...base,
          name: 'lentejas',
          storeId: 'fruteria',
          subIngredients: [{ name: 'agua', percentage: { min: 0, max: 101 } }],
        },
      ],
    },
    {
      ingredients: [
        {
          name: 'crema de verduras',
          storeId: 'fruteria',
          subIngredients: [
            {
              name: 'verduras',
              percentage: 62,
              subIngredients: [{ name: 'calabacín', percentage: { min: 20, max: 10 } }],
            },
          ],
        },
      ],
    },
    {
      ingredients: [
        {
          ...base,
          name: 'pan integral',
          storeId: 'supermercado',
          portion: { label: ' ', grams: 13 },
        },
      ],
    },
    {
      ingredients: [
        {
          ...base,
          name: 'pan integral',
          storeId: 'supermercado',
          portion: { label: '1 tostada', grams: 0 },
        },
      ],
    },
    {
      ingredients: [
        {
          ...base,
          name: 'pan integral',
          storeId: 'supermercado',
          portion: { label: '1 tostada', grams: { min: 20, max: 10 } },
        },
      ],
    },
  ])('rejects invalid ingredient data %#', (data) => {
    expect(validate(data)).toBe(false);
  });
});
