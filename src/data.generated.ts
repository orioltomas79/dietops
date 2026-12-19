// Generated from JSON schemas under data/ by npm run generate:types. Do not edit.

export type MealType = 'breakfast' | 'lunch' | 'afternoon' | 'dinner';
export type NonBlankStringList = string[];
export type MealAmount =
  | number
  | {
      min: number;
      max: number;
    };
/**
 * All recipes use the same unit for this ingredient.
 */
export type IngredientUnit = 'g' | 'unidad' | 'tostada' | 'vasito' | 'diente';
export type StoreId = 'supermercado' | 'fruteria' | 'carniceria' | 'pescaderia' | 'panaderia';

export interface DataSchemas {
  diet: Diet;
  profile: DietProfile;
  preferences: DietPreferences;
  catalog: MealCatalog;
  ingredients: IngredientData;
  shoppingList: ShoppingListData;
}
/**
 * Meal slots and the option IDs scheduled for each weekday.
 */
export interface Diet {
  $schema?: string;
  /**
   * Meal slots in display order. Exactly the four meal types, each once.
   *
   * @minItems 4
   * @maxItems 4
   */
  slots: MealSlot[];
  /**
   * Option IDs for each weekday, resolved in the matching meal type's file.
   */
  days: {
    lunes: Day;
    martes: Day;
    miércoles: Day;
    jueves: Day;
    viernes: Day;
    sábado: Day;
    domingo: Day;
  };
}
export interface MealSlot {
  type: MealType;
  label: string;
  /**
   * 24-hour time, HH:MM.
   */
  time: string;
}
export interface Day {
  breakfast: string;
  lunch: string;
  afternoon: string;
  dinner: string;
}
/**
 * Personal nutrition profile used by AI agents as context when generating or modifying the diet.
 */
export interface DietProfile {
  $schema?: string;
  basics: {
    age: number;
    sex: 'male' | 'female' | 'other';
    heightCm: number;
    weightKg: number;
  };
  goals: {
    /**
     * @minItems 1
     */
    primary: string[];
    notes?: string;
  };
  activity: {
    workday: string;
    restDay: string;
  };
  training: {
    fasted: boolean;
    startTime: string;
    sessions: {
      /**
       * @minItems 1
       */
      days: ('lunes' | 'martes' | 'miércoles' | 'jueves' | 'viernes' | 'sábado' | 'domingo')[];
      type: string;
      durationMinutes: number;
      details?: string;
    }[];
    recovery?: {
      /**
       * @minItems 1
       */
      days: ('lunes' | 'martes' | 'miércoles' | 'jueves' | 'viernes' | 'sábado' | 'domingo')[];
      type: string;
      startTime?: string;
      durationMinutes: number;
      details?: string;
    }[];
  };
  schedule: {
    wakeUp: string;
    bedtime: string;
    meals: {
      breakfast: string;
      lunch: string;
      afternoon: string;
      dinner: string;
    };
  };
  routine: {
    eatingLocation: string;
    batchCooking: boolean;
    hungerNotes: string;
  };
  drinks: {
    habits: NonBlankStringList;
    notes?: string;
  };
  health?: {
    allergies?: NonBlankStringList;
    intolerances?: NonBlankStringList;
    digestion?: NonBlankStringList;
    markers?: NonBlankStringList;
    supplements?: NonBlankStringList;
  };
}
/**
 * Mandatory user instructions that AI agents must follow when generating or modifying the diet.
 */
export interface DietPreferences {
  $schema?: string;
  /**
   * Free-text instructions in Spanish. Every instruction is mandatory; an empty list means no instructions.
   */
  instructions: string[];
}
export interface MealCatalog {
  $schema?: string;
  /**
   * @minItems 1
   */
  options: MealOption[];
}
export interface MealOption {
  id: string;
  title: string;
  description: string;
  /**
   * Amounts per meal, keyed by ingredient ID. Use {id} in the description for each amount.
   */
  ingredients: {
    [k: string]: MealAmount;
  };
}
/**
 * Ingredients permitted when generating a diet.
 */
export interface IngredientData {
  $schema?: string;
  /**
   * @minItems 1
   */
  ingredients: Ingredient[];
}
/**
 * An ingredient with a shop, optional reference portion weight, optional label sub-ingredients, and optional composition per 100 g.
 */
export interface Ingredient {
  id: string;
  unit: IngredientUnit;
  packaging?: Packaging;
  name: string;
  storeId: StoreId;
  portion?: Portion;
  /**
   * Optional product label sub-ingredients, with optional percentage (0-100).
   */
  subIngredients?: SubIngredient[];
  /**
   * Optional components per 100 g; missing components are unknown.
   */
  composition?: Component[];
}
/**
 * Shopping guidance for gram totals. For pots, grams represent the approximate yield in ml-sized containers.
 */
export interface Packaging {
  kind: 'unidad' | 'porción' | 'pote';
  grams: number;
  ml?: number;
  perPack?: number;
}
/**
 * Optional reference portion weight in grams (for example, 1 tostada = 13 g) to scale per-100-g composition.
 */
export interface Portion {
  label: string;
  /**
   * Positive weight in grams or range; min must not exceed max.
   */
  grams:
    | number
    | {
        min: number;
        max: number;
      };
}
export interface SubIngredient {
  name: string;
  /**
   * Optional percentage (0-100) or range; min must not exceed max.
   */
  percentage?:
    | number
    | {
        min: number;
        max: number;
      };
  /**
   * Optional nested sub-ingredients inside a compound label ingredient.
   */
  subIngredients?: SubIngredient[];
}
export interface Component {
  name: string;
  /**
   * Unit of the component amount per 100 g of ingredient.
   */
  unit: 'g' | 'mg' | 'µg' | 'kcal' | 'kJ';
  /**
   * A non-negative amount or range; min must not exceed max.
   */
  amount:
    | number
    | {
        min: number;
        max: number;
      };
}
export interface ShoppingListData {
  $schema?: string;
  revision: string;
  /**
   * @minItems 5
   * @maxItems 5
   */
  stores: StoreInfo[];
}
export interface StoreInfo {
  id: StoreId;
  name: string;
  description: string;
}
