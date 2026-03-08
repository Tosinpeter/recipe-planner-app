import React, { useState, useMemo, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    Pressable,
    FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search, X, Clock, Flame } from 'lucide-react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import Colors from '@/constants/colors';
import { useMealPlan } from '@/contexts/MealPlanContext';
import { Recipe, CuisineType, MealType } from '@/types/meal';

type FilterType = 'all' | CuisineType | MealType | 'quick' | 'medium' | 'long';

const FILTERS: { label: string; value: FilterType }[] = [
    { label: 'All', value: 'all' },
    { label: 'Breakfast', value: 'breakfast' },
    { label: 'Lunch', value: 'lunch' },
    { label: 'Dinner', value: 'dinner' },
    { label: 'Quick (<30m)', value: 'quick' },
    { label: 'Italian', value: 'italian' },
    { label: 'Greek', value: 'greek' },
    { label: 'Nigerian', value: 'nigerian' },
    { label: 'Mexican', value: 'mexican' },
    { label: 'Asian', value: 'asian' },
    { label: 'American', value: 'american' },
    { label: 'Mediterranean', value: 'mediterranean' },
];

function RecipeCard({ recipe }: { recipe: Recipe }) {
    const router = useRouter();
    const cuisineLabel = recipe.cuisine.charAt(0).toUpperCase() + recipe.cuisine.slice(1);

    return (
        <Pressable
            style={styles.recipeCard}
            onPress={() => router.push({ pathname: '/recipe-detail', params: { recipeId: recipe.id } })}
            testID={`recipe-card-${recipe.id}`}
        >
            <Image source={{ uri: recipe.imageUrl }} style={styles.recipeImage} contentFit="cover" transition={200} />
            <View style={styles.recipeOverlay} />
            <View style={styles.recipeContent}>
                <View style={styles.recipeBadges}>
                    <View style={styles.cuisineTag}>
                        <Text style={styles.cuisineTagText}>{cuisineLabel}</Text>
                    </View>
                </View>
                <Text style={styles.recipeName} numberOfLines={2}>{recipe.name}</Text>
                <View style={styles.recipeMeta}>
                    <View style={styles.metaItem}>
                        <Clock size={12} color="rgba(255,255,255,0.8)" />
                        <Text style={styles.metaText}>{recipe.cookingTime}m</Text>
                    </View>
                    <View style={styles.metaItem}>
                        <Flame size={12} color={Colors.accent} />
                        <Text style={styles.metaText}>{recipe.calories} cal</Text>
                    </View>
                </View>
            </View>
        </Pressable>
    );
}

export default function RecipesScreen() {
    const insets = useSafeAreaInsets();
    const { allRecipes } = useMealPlan();
    const [search, setSearch] = useState('');
    const [activeFilter, setActiveFilter] = useState<FilterType>('all');

    const filteredRecipes = useMemo(() => {
        let results = allRecipes;

        if (search.trim()) {
            const q = search.toLowerCase();
            results = results.filter(
                r => r.name.toLowerCase().includes(q) || r.cuisine.includes(q)
            );
        }

        if (activeFilter !== 'all') {
            if (activeFilter === 'quick') {
                results = results.filter(r => r.cookingTime < 30);
            } else if (activeFilter === 'medium') {
                results = results.filter(r => r.cookingTime >= 30 && r.cookingTime <= 60);
            } else if (activeFilter === 'long') {
                results = results.filter(r => r.cookingTime > 60);
            } else if (['breakfast', 'lunch', 'dinner'].includes(activeFilter)) {
                results = results.filter(r => r.mealType === activeFilter);
            } else {
                results = results.filter(r => r.cuisine === activeFilter);
            }
        }

        return results;
    }, [allRecipes, search, activeFilter]);

    const renderItem = useCallback(({ item }: { item: Recipe }) => (
        <RecipeCard recipe={item} />
    ), []);

    return (
        <View style={[styles.screen, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <Text style={styles.title}>Recipes</Text>
                <Text style={styles.subtitle}>{filteredRecipes.length} recipes available</Text>
            </View>

            <View style={styles.searchContainer}>
                <Search size={18} color={Colors.textMuted} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search recipes or cuisines..."
                    placeholderTextColor={Colors.textMuted}
                    value={search}
                    onChangeText={setSearch}
                    testID="recipe-search"
                />
                {search.length > 0 && (
                    <Pressable onPress={() => setSearch('')}>
                        <X size={18} color={Colors.textMuted} />
                    </Pressable>
                )}
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterRow}
                style={styles.filterScroll}
            >
                {FILTERS.map(f => (
                    <Pressable
                        key={f.value}
                        style={[styles.filterChip, activeFilter === f.value && styles.filterChipActive]}
                        onPress={() => setActiveFilter(f.value)}
                    >
                        <Text style={[styles.filterText, activeFilter === f.value && styles.filterTextActive]}>
                            {f.label}
                        </Text>
                    </Pressable>
                ))}
            </ScrollView>

            <FlatList
                data={filteredRecipes}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                numColumns={2}
                columnWrapperStyle={styles.gridRow}
                contentContainerStyle={styles.gridContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>No recipes match your search</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 8,
    },
    title: {
        fontSize: 26,
        fontWeight: '800' as const,
        color: Colors.text,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 13,
        color: Colors.textMuted,
        marginTop: 2,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        marginHorizontal: 20,
        marginBottom: 8,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.border,
        height: 44,
        gap: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: Colors.text,
    },
    filterScroll: {
        maxHeight: 44,
        marginBottom: 8,
    },
    filterRow: {
        paddingHorizontal: 20,
        gap: 6,
        alignItems: 'center',
    },
    filterChip: {
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    filterChipActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    filterText: {
        fontSize: 13,
        fontWeight: '500' as const,
        color: Colors.textSecondary,
    },
    filterTextActive: {
        color: Colors.white,
    },
    gridRow: {
        paddingHorizontal: 20,
        gap: 12,
    },
    gridContent: {
        paddingBottom: 30,
        gap: 12,
    },
    recipeCard: {
        flex: 1,
        height: 200,
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: Colors.surface,
    },
    recipeImage: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
    recipeOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.35)',
    },
    recipeContent: {
        flex: 1,
        justifyContent: 'flex-end',
        padding: 10,
    },
    recipeBadges: {
        flexDirection: 'row',
        marginBottom: 4,
    },
    cuisineTag: {
        backgroundColor: 'rgba(255,255,255,0.25)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
    },
    cuisineTagText: {
        fontSize: 10,
        fontWeight: '600' as const,
        color: Colors.white,
    },
    recipeName: {
        fontSize: 14,
        fontWeight: '700' as const,
        color: Colors.white,
        marginBottom: 4,
        lineHeight: 18,
    },
    recipeMeta: {
        flexDirection: 'row',
        gap: 10,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    metaText: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.85)',
        fontWeight: '500' as const,
    },
    emptyState: {
        paddingTop: 60,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 14,
        color: Colors.textMuted,
    },
});
