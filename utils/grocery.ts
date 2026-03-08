import {
  MealPlan,
  GroceryItem,
  GroceryCategory,
  Ingredient,
} from "@/types/meal";

const CATEGORY_ORDER: GroceryCategory[] = [
  "produce",
  "proteins",
  "dairy",
  "pantry",
  "spices",
];

export const CATEGORY_LABELS: Record<GroceryCategory, string> = {
  produce: "Produce",
  proteins: "Proteins",
  dairy: "Dairy",
  pantry: "Pantry Staples",
  spices: "Spices & Seasonings",
};

export const CATEGORY_ICONS: Record<GroceryCategory, string> = {
  produce: "🥬",
  proteins: "🥩",
  dairy: "🧀",
  pantry: "🫙",
  spices: "🌿",
};

export function generateGroceryList(plan: MealPlan): GroceryItem[] {
  const ingredientMap = new Map<
    string,
    { amount: number; unit: string; category: GroceryCategory }
  >();

  for (const day of plan.days) {
    const meals = [day.breakfast, day.lunch, day.dinner].filter(Boolean) as {
      ingredients: Ingredient[];
    }[];
    for (const meal of meals) {
      for (const ing of meal.ingredients) {
        const key = ing.name.toLowerCase();
        if (ingredientMap.has(key)) {
          const existing = ingredientMap.get(key)!;
          if (existing.unit === ing.unit) {
            existing.amount += ing.amount;
          }
        } else {
          ingredientMap.set(key, {
            amount: ing.amount,
            unit: ing.unit,
            category: ing.category,
          });
        }
      }
    }
  }

  const items: GroceryItem[] = [];
  let index = 0;

  for (const category of CATEGORY_ORDER) {
    for (const [name, data] of ingredientMap.entries()) {
      if (data.category === category) {
        items.push({
          id: `grocery-${index++}`,
          name: name.charAt(0).toUpperCase() + name.slice(1),
          amount: Math.round(data.amount * 100) / 100,
          unit: data.unit,
          category: data.category,
          checked: false,
          isCustom: false,
        });
      }
    }
  }

  return items;
}

export function groupByCategory(
  items: GroceryItem[],
): Record<GroceryCategory, GroceryItem[]> {
  const grouped: Record<GroceryCategory, GroceryItem[]> = {
    produce: [],
    proteins: [],
    dairy: [],
    pantry: [],
    spices: [],
  };

  for (const item of items) {
    grouped[item.category].push(item);
  }

  return grouped;
}

export function getGroceryStats(items: GroceryItem[]) {
  const total = items.length;
  const checked = items.filter((i) => i.checked).length;
  const progress = total > 0 ? checked / total : 0;
  return { total, checked, progress };
}
