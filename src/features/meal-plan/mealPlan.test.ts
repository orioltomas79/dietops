import { describe, expect, it } from 'vitest';
import diet from '../../../data/diet.json';
import breakfast from '../../../data/meal-options/meals/breakfast.json';
import { describeMeal } from './ingredients';
import { getMealImage, getMealOptionGroups, getMealsForDate, getWeekday } from './mealPlan';

describe('getMealOptionGroups', () => {
  it('lists every breakfast once in catalog order even when all days select the same dish', () => {
    const scheduled = breakfast.options[0];
    const days = Object.fromEntries(
      Object.entries(diet.days).map(([day, meals]) => [day, { ...meals, breakfast: scheduled.id }]),
    );
    const original = diet.days;
    try {
      Object.assign(diet, { days });
      expect(getMealOptionGroups()[0].options.map(({ id }) => id)).toEqual(
        breakfast.options.map(({ id }) => id),
      );
      expect(
        getMealsForDate(new Date(2025, 0, 7)).find(({ type }) => type === 'breakfast')?.title,
      ).toBe(scheduled.title);
    } finally {
      diet.days = original;
    }
  });
});

describe('getWeekday', () => {
  it('maps each date to its weekday', () => {
    expect(getWeekday(new Date(2025, 0, 6))).toBe('lunes');
    expect(getWeekday(new Date(2025, 0, 8))).toBe('miércoles');
    expect(getWeekday(new Date(2025, 0, 5))).toBe('domingo');
  });

  it('ignores the time of day and daylight-saving changes', () => {
    // 30 March 2025: clocks change in Spain, the day has 23 hours.
    expect(getWeekday(new Date(2025, 2, 31, 0, 30))).toBe('lunes');
    expect(getWeekday(new Date(2025, 2, 31, 23, 30))).toBe('lunes');
  });
});

describe('getMealsForDate', () => {
  it('returns the four meals of the day in slot order', () => {
    const meals = getMealsForDate(new Date(2025, 0, 6));

    expect(meals.map(({ type, label, time }) => ({ type, label, time }))).toEqual(diet.slots);
  });

  it('repeats the same dishes on the same weekday', () => {
    expect(getMealsForDate(new Date(2025, 0, 13))).toEqual(getMealsForDate(new Date(2025, 0, 6)));
  });

  it.each([
    ['lunes', 6],
    ['martes', 7],
    ['viernes', 10],
    ['domingo', 5],
  ] as const)('shows the breakfast assigned to %s, including shared recipes', (weekday, date) => {
    const id = diet.days[weekday].breakfast;
    const option = breakfast.options.find((option) => option.id === id)!;
    const meals = getMealsForDate(new Date(2025, 0, date));
    expect(meals.find((meal) => meal.type === 'breakfast')).toMatchObject({
      title: option.title,
      description: describeMeal(option),
    });
  });

  it('gives the same local image to different days sharing an option', () => {
    const mondayBreakfast = getMealsForDate(new Date(2025, 0, 6)).find(
      (meal) => meal.type === 'breakfast',
    )!;
    const fridayBreakfast = getMealsForDate(new Date(2025, 0, 10)).find(
      (meal) => meal.type === 'breakfast',
    )!;

    expect(diet.days.lunes.breakfast).toBe(diet.days.viernes.breakfast);
    expect(mondayBreakfast.image).toBe(fridayBreakfast.image);
    expect(mondayBreakfast.image).not.toMatch(/^https?:\/\//);
  });

  it('resolves local non-HTTP(S) images for every meal of the week', () => {
    for (let day = 5; day <= 11; day++) {
      for (const meal of getMealsForDate(new Date(2025, 0, day))) {
        expect(meal.image).toBeTruthy();
        expect(meal.image).not.toMatch(/^https?:\/\//);
      }
    }
  });
});

describe('getMealImage', () => {
  const sampleImages = {
    '../../../data/meal-options/images/breakfast/pan.svg': '/assets/breakfast-pan.svg',
    '../../../data/meal-options/images/afternoon/pan.svg': '/assets/afternoon-pan.svg',
  };

  it('resolves the same option ID independently per slot', () => {
    expect(getMealImage('breakfast', 'pan', sampleImages)).toBe('/assets/breakfast-pan.svg');
    expect(getMealImage('afternoon', 'pan', sampleImages)).toBe('/assets/afternoon-pan.svg');
  });

  it('throws a descriptive error when an option image is missing', () => {
    expect(() => getMealImage('breakfast', 'missing', sampleImages)).toThrow(
      'breakfast: missing image "missing.svg"',
    );
  });
});
