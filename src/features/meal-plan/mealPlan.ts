import diet from '../../../data/diet.json';
import type { MealSlot } from '../../data.generated';
import { catalogs, isMealType } from './catalogs';
import type { Meal, MealType, Weekday } from './types';

const slots: readonly MealSlot[] = diet.slots.map(({ type, ...slot }) => {
  if (!isMealType(type)) throw new Error(`Unknown meal type "${type}"`);
  return { type, ...slot };
});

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
  return slots.map((slot) => {
    const { type } = slot;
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
  const weekday = getWeekday(date);
  const day = diet.days[weekday];

  return slots.map((slot) => {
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
