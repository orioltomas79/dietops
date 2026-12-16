export type MealType = 'breakfast' | 'lunch' | 'afternoon' | 'dinner';

export type Weekday = 'lunes' | 'martes' | 'miércoles' | 'jueves' | 'viernes' | 'sábado' | 'domingo';

/** A fixed moment of the day when a meal is eaten. */
export type MealSlot = {
  type: MealType;
  label: string;
  time: string;
};

export type Dish = {
  title: string;
  description: string;
};

/** Shape of `data/diet.json`; its rules live in `data/diet.schema.json`. */
export type Diet = {
  slots: readonly MealSlot[];
  days: Record<Weekday, Record<MealType, string>>;
};

export type Meal = MealSlot & Dish & { image: string };
