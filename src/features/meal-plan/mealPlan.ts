import dietJson from '../../../data/diet.json';
import afternoon from '../../../data/meal-options/meals/afternoon.json';
import breakfast from '../../../data/meal-options/meals/breakfast.json';
import dinner from '../../../data/meal-options/meals/dinner.json';
import lunch from '../../../data/meal-options/meals/lunch.json';
import type { Diet, Meal, MealType, Weekday } from './types';

// Shape is guaranteed by the schema test in diet.test.ts.
const diet = dietJson as Diet;
const catalogs = { breakfast, lunch, afternoon, dinner };

export const MEAL_OPTION_IMAGES: Readonly<Record<string, string>> = import.meta.glob(
  '../../../data/meal-options/images/*/*.svg',
  { eager: true, import: 'default' },
);

export function getMealImage(
  slot: MealType,
  id: string,
  images: Readonly<Record<string, string>> = MEAL_OPTION_IMAGES,
): string {
  const image = images[`../../../data/meal-options/images/${slot}/${id}.svg`];
  if (!image) throw new Error(`${slot}: missing image "${id}.svg"`);
  return image;
}

const WEEKDAYS: readonly Weekday[] = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

/** Monday = 0 ... Sunday = 6, from the local calendar day. */
function getWeekdayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

export function getWeekday(date: Date): Weekday {
  return WEEKDAYS[getWeekdayIndex(date)];
}

export function getMealOptionGroups() {
  return (['breakfast', 'lunch', 'afternoon', 'dinner'] as const).map((type) => {
    const slot = diet.slots.find((item) => item.type === type)!;
    return {
      ...slot,
      options: catalogs[type].options.map((dish) => ({
        ...slot,
        ...dish,
        image: getMealImage(type, dish.id),
      })),
    };
  });
}

export function getMealsForDate(date: Date): Meal[] {
  const weekdayIndex = getWeekdayIndex(date);
  const weekday = WEEKDAYS[weekdayIndex];
  const day = diet.days[weekday];

  return diet.slots.map((slot) => {
    const id = day[slot.type];
    const dish = catalogs[slot.type].options.find((option) => option.id === id);
    if (!dish) throw new Error(`${weekday}.${slot.type}: unknown option "${id}"`);
    return {
      ...slot,
      title: dish.title,
      description: dish.description,
      image: getMealImage(slot.type, id),
    };
  });
}
