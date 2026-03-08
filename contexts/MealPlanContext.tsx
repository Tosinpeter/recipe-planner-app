import { useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useMutation } from '@tanstack/react-query';
import createContextHook from '@nkzw/create-context-hook';
import { generateObject } from '@rork-ai/toolkit-sdk';
import { z } from 'zod';
import {
    MealPlan,
    MealPreferences,
    GroceryItem,
    DEFAULT_PREFERENCES,
    Recipe,
    GroceryCategory,
} from '@/types/meal';
import { SAMPLE_MEAL_PLAN, ALL_RECIPES } from '@/mocks/sampleData';
import { generateGroceryList } from '@/utils/grocery';

const STORAGE_KEYS = {
    CURRENT_PLAN: 'meal_current_plan',
    SAVED_PLANS: 'meal_saved_plans',
    PREFERENCES: 'meal_preferences',
    GROCERY_LIST: 'meal_grocery_list',
};

const ingredientSchema = z.object({
    name: z.string(),
    amount: z.number(),
    unit: z.string(),
    category: z.enum(['produce', 'proteins', 'dairy', 'pantry', 'spices']),
});

const recipeSchema = z.object({
    name: z.string(),
    cuisine: z.enum(['italian', 'greek', 'nigerian', 'mexican', 'asian', 'american', 'mediterranean', 'middle-eastern', 'mixed']),
    dietaryType: z.enum(['balanced', 'high-protein', 'vegetarian', 'low-carb', 'vegan']),
    cookingTime: z.number(),
    calories: z.number(),
    servings: z.number(),
    ingredients: z.array(ingredientSchema),
    instructions: z.array(z.string()),
});

const dayPlanSchema = z.object({
    day: z.string(),
    breakfast: recipeSchema.optional(),
    lunch: recipeSchema.optional(),
    dinner: recipeSchema.optional(),
});

const mealPlanResponseSchema = z.object({
    name: z.string(),
    days: z.array(dayPlanSchema),
});

function addIdsToRecipes(plan: z.infer<typeof mealPlanResponseSchema>, prefs: MealPreferences): MealPlan {
    let recipeIndex = 0;
    const imagePool = [
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=300&fit=crop',
    ];

    const addIdToRecipe = (r: z.infer<typeof recipeSchema>, mealType: 'breakfast' | 'lunch' | 'dinner'): Recipe => {
        const id = `ai-${Date.now()}-${recipeIndex}`;
        const imageUrl = imagePool[recipeIndex % imagePool.length];
        recipeIndex++;
        return { ...r, id, mealType, imageUrl };
    };

    return {
        id: `plan-${Date.now()}`,
        name: plan.name,
        createdAt: new Date().toISOString(),
        preferences: prefs,
        days: plan.days.map(d => ({
            day: d.day,
            breakfast: d.breakfast ? addIdToRecipe(d.breakfast, 'breakfast') : undefined,
            lunch: d.lunch ? addIdToRecipe(d.lunch, 'lunch') : undefined,
            dinner: d.dinner ? addIdToRecipe(d.dinner, 'dinner') : undefined,
        })),
    };
}

export const [MealPlanProvider, useMealPlan] = createContextHook(() => {
    const [currentPlan, setCurrentPlan] = useState<MealPlan | null>(null);
    const [groceryList, setGroceryList] = useState<GroceryItem[]>([]);
    const [savedPlans, setSavedPlans] = useState<MealPlan[]>([]);
    const [preferences, setPreferencesState] = useState<MealPreferences>(DEFAULT_PREFERENCES);
    const [selectedDay, setSelectedDay] = useState<number>(0);

    const savedDataQuery = useQuery({
        queryKey: ['meal-plan-data'],
        queryFn: async () => {
            console.log('[MealPlan] Loading saved data from AsyncStorage...');
            const [planStr, savedStr, prefsStr, groceryStr] = await Promise.all([
                AsyncStorage.getItem(STORAGE_KEYS.CURRENT_PLAN),
                AsyncStorage.getItem(STORAGE_KEYS.SAVED_PLANS),
                AsyncStorage.getItem(STORAGE_KEYS.PREFERENCES),
                AsyncStorage.getItem(STORAGE_KEYS.GROCERY_LIST),
            ]);

            return {
                currentPlan: planStr ? JSON.parse(planStr) as MealPlan : null,
                savedPlans: savedStr ? JSON.parse(savedStr) as MealPlan[] : [],
                preferences: prefsStr ? JSON.parse(prefsStr) as MealPreferences : DEFAULT_PREFERENCES,
                groceryList: groceryStr ? JSON.parse(groceryStr) as GroceryItem[] : [],
            };
        },
    });

    useEffect(() => {
        if (savedDataQuery.data) {
            const data = savedDataQuery.data;
            if (data.currentPlan) {
                setCurrentPlan(data.currentPlan);
                if (data.groceryList.length > 0) {
                    setGroceryList(data.groceryList);
                } else {
                    setGroceryList(generateGroceryList(data.currentPlan));
                }
            } else {
                setCurrentPlan(SAMPLE_MEAL_PLAN);
                setGroceryList(generateGroceryList(SAMPLE_MEAL_PLAN));
            }
            setSavedPlans(data.savedPlans);
            setPreferencesState(data.preferences);
        }
    }, [savedDataQuery.data]);

    const persistPlan = useCallback(async (plan: MealPlan, grocery: GroceryItem[]) => {
        await Promise.all([
            AsyncStorage.setItem(STORAGE_KEYS.CURRENT_PLAN, JSON.stringify(plan)),
            AsyncStorage.setItem(STORAGE_KEYS.GROCERY_LIST, JSON.stringify(grocery)),
        ]);
    }, []);

    const generatePlanMutation = useMutation({
        mutationFn: async (customPrompt?: string) => {
            console.log('[MealPlan] Generating new meal plan with AI...');
            const mealsToInclude = preferences.includeMeals.join(', ');
            const prompt = customPrompt
                ? customPrompt
                : `Generate a 7-day meal plan for ${preferences.people} people.
Dietary preference: ${preferences.diet}
Budget level: ${preferences.budget}
Cuisine preference: ${preferences.cuisine === 'mixed' ? 'diverse mix of cuisines' : preferences.cuisine}
Include these meals each day: ${mealsToInclude}
Make the recipes delicious, realistic, and with accurate ingredient measurements.`;

            const result = await generateObject({
                messages: [{ role: 'user', content: prompt }],
                schema: mealPlanResponseSchema,
            });

            return addIdsToRecipes(result, preferences);
        },
        onSuccess: (plan) => {
            console.log('[MealPlan] AI plan generated successfully');
            setCurrentPlan(plan);
            const grocery = generateGroceryList(plan);
            setGroceryList(grocery);
            setSelectedDay(0);
            persistPlan(plan, grocery);
        },
        onError: (error) => {
            console.error('[MealPlan] AI generation failed:', error);
        },
    });

    const setPreferences = useCallback(async (prefs: MealPreferences) => {
        setPreferencesState(prefs);
        await AsyncStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(prefs));
    }, []);

    const toggleGroceryItem = useCallback((itemId: string) => {
        setGroceryList(prev => {
            const updated = prev.map(item =>
                item.id === itemId ? { ...item, checked: !item.checked } : item
            );
            AsyncStorage.setItem(STORAGE_KEYS.GROCERY_LIST, JSON.stringify(updated));
            return updated;
        });
    }, []);

    const addCustomGroceryItem = useCallback((name: string, category: GroceryCategory) => {
        setGroceryList(prev => {
            const newItem: GroceryItem = {
                id: `custom-${Date.now()}`,
                name,
                amount: 1,
                unit: 'item',
                category,
                checked: false,
                isCustom: true,
            };
            const updated = [...prev, newItem];
            AsyncStorage.setItem(STORAGE_KEYS.GROCERY_LIST, JSON.stringify(updated));
            return updated;
        });
    }, []);

    const removeGroceryItem = useCallback((itemId: string) => {
        setGroceryList(prev => {
            const updated = prev.filter(item => item.id !== itemId);
            AsyncStorage.setItem(STORAGE_KEYS.GROCERY_LIST, JSON.stringify(updated));
            return updated;
        });
    }, []);

    const savePlan = useCallback(async () => {
        if (!currentPlan) return;
        const updated = [currentPlan, ...savedPlans.filter(p => p.id !== currentPlan.id)];
        setSavedPlans(updated);
        await AsyncStorage.setItem(STORAGE_KEYS.SAVED_PLANS, JSON.stringify(updated));
        console.log('[MealPlan] Plan saved');
    }, [currentPlan, savedPlans]);

    const loadPlan = useCallback((plan: MealPlan) => {
        setCurrentPlan(plan);
        const grocery = generateGroceryList(plan);
        setGroceryList(grocery);
        setSelectedDay(0);
        persistPlan(plan, grocery);
    }, [persistPlan]);

    const deleteSavedPlan = useCallback(async (planId: string) => {
        const updated = savedPlans.filter(p => p.id !== planId);
        setSavedPlans(updated);
        await AsyncStorage.setItem(STORAGE_KEYS.SAVED_PLANS, JSON.stringify(updated));
    }, [savedPlans]);

    const allRecipes = useMemo(() => {
        if (!currentPlan) return ALL_RECIPES;
        const planRecipes: Recipe[] = [];
        for (const day of currentPlan.days) {
            if (day.breakfast) planRecipes.push(day.breakfast);
            if (day.lunch) planRecipes.push(day.lunch);
            if (day.dinner) planRecipes.push(day.dinner);
        }
        const existingIds = new Set(planRecipes.map(r => r.id));
        const extras = ALL_RECIPES.filter(r => !existingIds.has(r.id));
        return [...planRecipes, ...extras];
    }, [currentPlan]);

    return {
        currentPlan,
        groceryList,
        savedPlans,
        preferences,
        selectedDay,
        allRecipes,
        isLoading: savedDataQuery.isLoading,
        isGenerating: generatePlanMutation.isPending,
        generateError: generatePlanMutation.error,
        setSelectedDay,
        setPreferences,
        generatePlan: generatePlanMutation.mutate,
        toggleGroceryItem,
        addCustomGroceryItem,
        removeGroceryItem,
        savePlan,
        loadPlan,
        deleteSavedPlan,
    };
});
