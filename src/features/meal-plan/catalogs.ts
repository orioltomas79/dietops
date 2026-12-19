import afternoon from '../../../data/meal-options/meals/afternoon.json';
import breakfast from '../../../data/meal-options/meals/breakfast.json';
import dinner from '../../../data/meal-options/meals/dinner.json';
import lunch from '../../../data/meal-options/meals/lunch.json';
import type { Day, MealCatalog, MealType } from '../../data.generated';

export const catalogs: Record<MealType, MealCatalog> = { breakfast, lunch, afternoon, dinner };

export function isMealType(type: string): type is MealType {
  return Object.hasOwn(catalogs, type);
}

export function scheduledOption(day: Day, type: MealType) {
  const dish = catalogs[type].options.find(({ id }) => id === day[type]);
  if (!dish) throw new Error(`${type}: unknown option "${day[type]}"`);
  return dish;
}
