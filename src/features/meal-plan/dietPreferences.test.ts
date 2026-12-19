import { describe, expect, it } from 'vitest';
import dietPreferences from '../../../data/diet-preferences.json';
import dietPreferencesSchema from '../../../data/diet-preferences.schema.json';
import type { DietPreferences } from '../../data.generated';
import { dataSchema } from '../../test/dataSchema';

const validate = dataSchema.compile<DietPreferences>(dietPreferencesSchema);

describe('diet-preferences.json', () => {
  it('matches the diet instructions schema', () => {
    expect(validate(dietPreferences), dataSchema.errorsText(validate.errors)).toBe(true);
  });

  it.each([
    { instructions: [] },
    { instructions: ['Nunca pescado en la cena.', 'Legumbres al menos dos veces por semana.'] },
  ])('accepts valid instructions %#', (data) => {
    expect(validate(data)).toBe(true);
  });

  it.each([
    {},
    { instructions: 'Nunca pescado en la cena.' },
    { instructions: [42] },
    { instructions: [''] },
    { instructions: [' \t\n'] },
    { instructions: ['Nunca pescado en la cena.', 'Nunca pescado en la cena.'] },
    { instructions: [], other: true },
  ])('rejects invalid instructions %#', (data) => {
    expect(validate(data)).toBe(false);
  });
});
