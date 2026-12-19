import type { Diet, MealOption, MealSlot } from '../../data.generated';

export type { MealType } from '../../data.generated';

export type Weekday = keyof Diet['days'];
export type Meal = MealSlot & Pick<MealOption, 'title' | 'description'> & { image: string };
