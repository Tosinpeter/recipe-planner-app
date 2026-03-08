export type CuisineType =
  | "italian"
  | "greek"
  | "nigerian"
  | "mexican"
  | "asian"
  | "american"
  | "mediterranean"
  | "middle-eastern"
  | "mixed";

export type DietaryType =
  | "balanced"
  | "high-protein"
  | "vegetarian"
  | "low-carb"
  | "vegan";

export type BudgetLevel = "low" | "medium" | "premium";

export type MealType = "breakfast" | "lunch" | "dinner";

export type GroceryCategory =
  | "produce"
  | "proteins"
  | "dairy"
  | "pantry"
  | "spices";

export interface Ingredient {
  name: string;
  amount: number;
  unit: string;
  category: GroceryCategory;
}

export interface Recipe {
  id: string;
  name: string;
  cuisine: CuisineType;
  dietaryType: DietaryType;
  mealType: MealType;
  cookingTime: number;
  calories: number;
  servings: number;
  ingredients: Ingredient[];
  instructions: string[];
  imageUrl: string;
}

export interface DayPlan {
  day: string;
  breakfast?: Recipe;
  lunch?: Recipe;
  dinner?: Recipe;
}

export interface MealPlan {
  id: string;
  name: string;
  days: DayPlan[];
  createdAt: string;
  preferences: MealPreferences;
}

export interface MealPreferences {
  people: number;
  diet: DietaryType;
  budget: BudgetLevel;
  cuisine: CuisineType;
  includeMeals: MealType[];
}

export interface GroceryItem {
  id: string;
  name: string;
  amount: number;
  unit: string;
  category: GroceryCategory;
  checked: boolean;
  isCustom: boolean;
}

export interface Deal {
  id: string;
  store: string;
  itemName: string;
  originalPrice: number;
  salePrice: number;
  discountPercent: number;
  validUntil: string;
  category: GroceryCategory;
  imageUrl?: string;
}

export interface StorePlan {
  store: string;
  items: string[];
  estimatedSavings: number;
  storeColor: string;
}

export const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export const CUISINE_OPTIONS: { label: string; value: CuisineType }[] = [
  { label: "Mixed", value: "mixed" },
  { label: "Italian", value: "italian" },
  { label: "Greek", value: "greek" },
  { label: "Nigerian", value: "nigerian" },
  { label: "Mexican", value: "mexican" },
  { label: "Asian", value: "asian" },
  { label: "American", value: "american" },
  { label: "Mediterranean", value: "mediterranean" },
  { label: "Middle Eastern", value: "middle-eastern" },
];

export const DIET_OPTIONS: { label: string; value: DietaryType }[] = [
  { label: "Balanced", value: "balanced" },
  { label: "High Protein", value: "high-protein" },
  { label: "Vegetarian", value: "vegetarian" },
  { label: "Low Carb", value: "low-carb" },
  { label: "Vegan", value: "vegan" },
];

export const BUDGET_OPTIONS: { label: string; value: BudgetLevel }[] = [
  { label: "Budget", value: "low" },
  { label: "Moderate", value: "medium" },
  { label: "Premium", value: "premium" },
];

export const DEFAULT_PREFERENCES: MealPreferences = {
  people: 2,
  diet: "balanced",
  budget: "medium",
  cuisine: "mixed",
  includeMeals: ["breakfast", "lunch", "dinner"],
};
