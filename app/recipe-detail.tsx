import React, { useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Pressable,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Clock, Flame, Users } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useMealPlan } from '@/contexts/MealPlanContext';
import { CATEGORY_ICONS } from '@/utils/grocery';
import { GroceryCategory } from '@/types/meal';

export default function RecipeDetailScreen() {
    const { recipeId } = useLocalSearchParams<{ recipeId: string }>();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { allRecipes } = useMealPlan();

    const recipe = useMemo(() =>
        allRecipes.find(r => r.id === recipeId),
        [allRecipes, recipeId]
    );

    if (!recipe) {
        return (
            <View style={[styles.screen, { paddingTop: insets.top }]}>
                <Stack.Screen options={{ headerShown: false }} />
                <View style={styles.notFound}>
                    <Text style={styles.notFoundText}>Recipe not found</Text>
                    <Pressable onPress={() => router.back()} style={styles.backBtn}>
                        <Text style={styles.backBtnText}>Go Back</Text>
                    </Pressable>
                </View>
            </View>
        );
    }

    const cuisineLabel = recipe.cuisine.charAt(0).toUpperCase() + recipe.cuisine.slice(1);
    const dietLabel = recipe.dietaryType.charAt(0).toUpperCase() + recipe.dietaryType.slice(1).replace('-', ' ');

    return (
        <View style={styles.screen}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScrollView
                style={styles.flex}
                showsVerticalScrollIndicator={false}
                bounces={false}
            >
                <View style={styles.heroContainer}>
                    <Image source={{ uri: recipe.imageUrl }} style={styles.heroImage} contentFit="cover" transition={200} />
                    <View style={styles.heroOverlay} />
                    <Pressable
                        style={[styles.backButton, { top: insets.top + 8 }]}
                        onPress={() => router.back()}
                        testID="recipe-back-btn"
                    >
                        <ArrowLeft size={22} color={Colors.white} />
                    </Pressable>
                    <View style={styles.heroContent}>
                        <View style={styles.heroBadges}>
                            <View style={styles.heroBadge}>
                                <Text style={styles.heroBadgeText}>{cuisineLabel}</Text>
                            </View>
                            <View style={[styles.heroBadge, { backgroundColor: 'rgba(245,158,11,0.3)' }]}>
                                <Text style={styles.heroBadgeText}>{dietLabel}</Text>
                            </View>
                        </View>
                        <Text style={styles.heroTitle}>{recipe.name}</Text>
                    </View>
                </View>

                <View style={styles.metaRow}>
                    <View style={styles.metaCard}>
                        <Clock size={18} color={Colors.primary} />
                        <Text style={styles.metaValue}>{recipe.cookingTime}m</Text>
                        <Text style={styles.metaLabel}>Cook Time</Text>
                    </View>
                    <View style={styles.metaCard}>
                        <Flame size={18} color={Colors.accent} />
                        <Text style={styles.metaValue}>{recipe.calories}</Text>
                        <Text style={styles.metaLabel}>Calories</Text>
                    </View>
                    <View style={styles.metaCard}>
                        <Users size={18} color={Colors.textSecondary} />
                        <Text style={styles.metaValue}>{recipe.servings}</Text>
                        <Text style={styles.metaLabel}>Servings</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Ingredients</Text>
                    <View style={styles.ingredientsList}>
                        {recipe.ingredients.map((ing, i) => (
                            <View key={i} style={styles.ingredientRow}>
                                <Text style={styles.ingredientEmoji}>
                                    {CATEGORY_ICONS[ing.category as GroceryCategory] ?? '•'}
                                </Text>
                                <Text style={styles.ingredientName}>{ing.name}</Text>
                                <Text style={styles.ingredientAmount}>
                                    {ing.amount} {ing.unit}
                                </Text>
                            </View>
                        ))}
                    </View>
                </View>

                <View style={[styles.section, { paddingBottom: insets.bottom + 30 }]}>
                    <Text style={styles.sectionTitle}>Instructions</Text>
                    <View style={styles.instructionsList}>
                        {recipe.instructions.map((step, i) => (
                            <View key={i} style={styles.instructionRow}>
                                <View style={styles.stepNumber}>
                                    <Text style={styles.stepNumberText}>{i + 1}</Text>
                                </View>
                                <Text style={styles.stepText}>{step}</Text>
                            </View>
                        ))}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    flex: {
        flex: 1,
    },
    notFound: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
    },
    notFoundText: {
        fontSize: 16,
        color: Colors.textMuted,
    },
    backBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 10,
    },
    backBtnText: {
        color: Colors.white,
        fontWeight: '600' as const,
    },
    heroContainer: {
        height: 280,
        position: 'relative',
    },
    heroImage: {
        width: '100%',
        height: '100%',
    },
    heroOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    backButton: {
        position: 'absolute',
        left: 16,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.4)',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
    },
    heroContent: {
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
    },
    heroBadges: {
        flexDirection: 'row',
        gap: 6,
        marginBottom: 8,
    },
    heroBadge: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    heroBadgeText: {
        fontSize: 12,
        fontWeight: '600' as const,
        color: Colors.white,
    },
    heroTitle: {
        fontSize: 26,
        fontWeight: '800' as const,
        color: Colors.white,
        lineHeight: 32,
    },
    metaRow: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 16,
        gap: 10,
    },
    metaCard: {
        flex: 1,
        backgroundColor: Colors.surface,
        borderRadius: 14,
        padding: 14,
        alignItems: 'center',
        gap: 4,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    metaValue: {
        fontSize: 18,
        fontWeight: '800' as const,
        color: Colors.text,
    },
    metaLabel: {
        fontSize: 11,
        color: Colors.textMuted,
        fontWeight: '500' as const,
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700' as const,
        color: Colors.text,
        marginBottom: 12,
    },
    ingredientsList: {
        backgroundColor: Colors.surface,
        borderRadius: 14,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    ingredientRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.borderLight,
        gap: 10,
    },
    ingredientEmoji: {
        fontSize: 16,
        width: 24,
        textAlign: 'center',
    },
    ingredientName: {
        flex: 1,
        fontSize: 14,
        fontWeight: '500' as const,
        color: Colors.text,
    },
    ingredientAmount: {
        fontSize: 13,
        color: Colors.textSecondary,
        fontWeight: '600' as const,
    },
    instructionsList: {
        gap: 14,
    },
    instructionRow: {
        flexDirection: 'row',
        gap: 12,
    },
    stepNumber: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 2,
    },
    stepNumberText: {
        fontSize: 13,
        fontWeight: '700' as const,
        color: Colors.white,
    },
    stepText: {
        flex: 1,
        fontSize: 14,
        color: Colors.textSecondary,
        lineHeight: 22,
    },
});
