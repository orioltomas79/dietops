import Ajv from 'ajv';
import { describe, expect, it } from 'vitest';
import diet from '../../../data/diet.json';
import dietSchema from '../../../data/diet.schema.json';
import afternoon from '../../../data/meal-options/meals/afternoon.json';
import breakfast from '../../../data/meal-options/meals/breakfast.json';
import dinner from '../../../data/meal-options/meals/dinner.json';
import lunch from '../../../data/meal-options/meals/lunch.json';
import optionsSchema from '../../../data/meal-options/meal-options.schema.json';
import { MEAL_OPTION_IMAGES } from './mealPlan';
import type { MealType } from './types';

const ajv = new Ajv({ allErrors: true });
const validate = ajv.compile(dietSchema);
const validateOptions = ajv.compile(optionsSchema);
const catalogs = { breakfast, lunch, afternoon, dinner };

function checkImages(
  files: Record<MealType, { options: { id: string }[] }>,
  images: Readonly<Record<string, string>>,
): string[] {
  const errors: string[] = [];
  for (const slot of Object.keys(files) as MealType[]) {
    for (const { id } of files[slot].options) {
      if (!images[`../../../data/meal-options/images/${slot}/${id}.svg`]) {
        errors.push(`${slot}: missing image "${id}.svg"`);
      }
    }
  }
  return errors;
}

function checkLinks(
  days: Record<string, Record<MealType, string>>,
  files: Record<MealType, { options: { id: string }[] }>,
): string[] {
  const errors: string[] = [];
  for (const slot of Object.keys(files) as MealType[]) {
    const ids = new Set<string>();
    for (const { id } of files[slot].options) {
      if (ids.has(id)) errors.push(`${slot}: duplicate option "${id}"`);
      ids.add(id);
    }
    for (const [weekday, day] of Object.entries(days)) {
      if (!ids.has(day[slot])) errors.push(`${weekday}.${slot}: unknown option "${day[slot]}"`);
    }
  }
  return errors;
}

function cloneDiet(): typeof diet {
  return structuredClone(diet);
}

describe('diet.json', () => {
  it('matches the diet schema', () => {
    const valid = validate(diet);

    expect(valid, new Ajv().errorsText(validate.errors)).toBe(true);
  });

  it('rejects a missing weekday', () => {
    const { jueves: _removed, ...days } = cloneDiet().days;

    expect(validate({ ...diet, days })).toBe(false);
  });

  it.each([{ title: 'Pan', description: 'Pan integral.' }, '   '])('rejects an inline dish or blank selection', (breakfast) => {
    const days = { ...diet.days, lunes: { ...diet.days.lunes, breakfast } };
    expect(validate({ ...diet, days })).toBe(false);
  });

  it('rejects a day without one of its meals', () => {
    const broken = cloneDiet();
    const { dinner: _removed, ...martes } = broken.days.martes;

    expect(validate({ ...broken, days: { ...broken.days, martes } })).toBe(false);
  });

  describe('slot option schema', () => {
    const dish = { id: 'pan', title: 'Pan', description: 'Pan integral.' };

    it.each(Object.entries(catalogs))('validates %s.json', (_slot, catalog) => {
      expect(validateOptions(catalog), ajv.errorsText(validateOptions.errors)).toBe(true);
    });

    it('allows one or more options but not an empty catalog', () => {
      expect(validateOptions({ options: [dish] })).toBe(true);
      expect(validateOptions({ options: [dish, { ...dish, id: 'otro' }] })).toBe(true);
      expect(validateOptions({ options: [] })).toBe(false);
    });

    describe('schedule references', () => {
      const days = { lunes: { breakfast: 'pan', lunch: 'arroz', afternoon: 'pan', dinner: 'pollo' } };
      const files = {
        breakfast: { options: [{ id: 'pan' }, { id: 'avena' }] },
        lunch: { options: [{ id: 'arroz' }] },
        afternoon: { options: [{ id: 'pan' }] },
        dinner: { options: [{ id: 'pollo' }] },
      };

      it('resolves every scheduled selection in its slot file', () => {
        expect(checkLinks(diet.days, catalogs)).toEqual([]);
      });

      it('allows unused options and the same ID in different slots', () => {
        expect(checkLinks(days, files)).toEqual([]);
      });

      it.each(['eliminado', 'arroz'])('reports missing breakfast ID %s even if another slot has it', (id) => {
        expect(checkLinks({ lunes: { ...days.lunes, breakfast: id } }, files))
          .toEqual([`lunes.breakfast: unknown option "${id}"`]);
      });

      it('identifies duplicate IDs within a single slot', () => {
        expect(checkLinks(days, { ...files, dinner: { options: [{ id: 'pollo' }, { id: 'pollo' }] } }))
          .toEqual(['dinner: duplicate option "pollo"']);
      });
    });

    describe('option images', () => {
      const files = {
        breakfast: { options: [{ id: 'pan' }] },
        lunch: { options: [{ id: 'arroz' }] },
        afternoon: { options: [{ id: 'pan' }] },
        dinner: { options: [{ id: 'pollo' }] },
      };
      const images = {
        '../../../data/meal-options/images/breakfast/pan.svg': 'breakfast-pan',
        '../../../data/meal-options/images/lunch/arroz.svg': 'lunch-arroz',
        '../../../data/meal-options/images/afternoon/pan.svg': 'afternoon-pan',
        '../../../data/meal-options/images/dinner/pollo.svg': 'dinner-pollo',
      };

      it('has a matching SVG image for every option in all four slot catalogs', () => {
        expect(checkImages(catalogs, MEAL_OPTION_IMAGES)).toEqual([]);
      });

      it('reports a missing option image with its slot and option ID', () => {
        expect(
          checkImages({ ...files, breakfast: { options: [{ id: 'pan' }, { id: 'tostada-aguacate' }] } }, images),
        ).toEqual(['breakfast: missing image "tostada-aguacate.svg"']);
      });

      it('requires separate images when two slots share an option ID', () => {
        const { '../../../data/meal-options/images/afternoon/pan.svg': _removed, ...partialImages } = images;

        expect(checkImages(files, partialImages)).toEqual(['afternoon: missing image "pan.svg"']);
      });
    });

    it.each(['id', 'title', 'description'])('rejects a blank %s', (field) => {
      expect(validateOptions({ options: [{ ...dish, [field]: ' ' }] })).toBe(false);
    });
  });

  it('rejects a slot list that repeats a meal type instead of listing all four', () => {
    const broken = cloneDiet();
    broken.slots[3] = { ...broken.slots[3], type: 'lunch' };

    expect(validate(broken)).toBe(false);
  });

  it('rejects the removed snack slot', () => {
    const broken = cloneDiet();
    broken.slots[3] = { ...broken.slots[3], type: 'snack' };

    expect(validate(broken)).toBe(false);
  });

  it.each(['8:00', '25:00'])('rejects the slot time %s', (time) => {
    const broken = cloneDiet();
    broken.slots[0].time = time;

    expect(validate(broken)).toBe(false);
  });
});
