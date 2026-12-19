import afternoon from '../../../data/meal-options/meals/afternoon.json';
import breakfast from '../../../data/meal-options/meals/breakfast.json';
import dinner from '../../../data/meal-options/meals/dinner.json';
import lunch from '../../../data/meal-options/meals/lunch.json';
import type { MealCatalog, MealType } from '../../data.generated';

export const catalogs = { breakfast, lunch, afternoon, dinner } satisfies Record<MealType, MealCatalog>;

export function isMealType(type: string): type is MealType {
  return Object.hasOwn(catalogs, type);
}
