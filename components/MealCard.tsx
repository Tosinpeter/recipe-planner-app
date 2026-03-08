import React, { useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { Image } from 'expo-image';
import { Clock, Flame, Users } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import Colors from '@/constants/colors';
import { Recipe } from '@/types/meal';

interface MealCardProps {
    recipe: Recipe;
    mealLabel: string;
    compact?: boolean;
}

export default React.memo(function MealCard({ recipe, mealLabel, compact }: MealCardProps) {
    const router = useRouter();
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const onPressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.97,
            useNativeDriver: true,
        }).start();
    };

    const onPressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 3,
            useNativeDriver: true,
        }).start();
    };

    const cuisineLabel = recipe.cuisine.charAt(0).toUpperCase() + recipe.cuisine.slice(1);

    return (
        <Animated.View style={[styles.container, compact && styles.containerCompact, { transform: [{ scale: scaleAnim }] }]}>
            <Pressable
                onPress={() => router.push({ pathname: '/recipe-detail', params: { recipeId: recipe.id } })}
                onPressIn={onPressIn}
                onPressOut={onPressOut}
                testID={`meal-card-${recipe.id}`}
            >
                <View style={styles.imageContainer}>
                    <Image
                        source={{ uri: recipe.imageUrl }}
                        style={styles.image}
                        contentFit="cover"
                        transition={200}
                    />
                    <View style={styles.mealBadge}>
                        <Text style={styles.mealBadgeText}>{mealLabel}</Text>
                    </View>
                    <View style={styles.cuisineBadge}>
                        <Text style={styles.cuisineBadgeText}>{cuisineLabel}</Text>
                    </View>
                </View>
                <View style={styles.content}>
                    <Text style={styles.name} numberOfLines={2}>{recipe.name}</Text>
                    <View style={styles.metaRow}>
                        <View style={styles.metaItem}>
                            <Clock size={13} color={Colors.textMuted} />
                            <Text style={styles.metaText}>{recipe.cookingTime}m</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Flame size={13} color={Colors.accent} />
                            <Text style={styles.metaText}>{recipe.calories} cal</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Users size={13} color={Colors.textMuted} />
                            <Text style={styles.metaText}>{recipe.servings}</Text>
                        </View>
                    </View>
                </View>
            </Pressable>
        </Animated.View>
    );
});

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    containerCompact: {
        width: 220,
        marginRight: 12,
        marginBottom: 0,
    },
    imageContainer: {
        position: 'relative',
        height: 140,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    mealBadge: {
        position: 'absolute',
        top: 10,
        left: 10,
        backgroundColor: Colors.primary,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    mealBadgeText: {
        color: Colors.white,
        fontSize: 11,
        fontWeight: '700' as const,
        textTransform: 'uppercase' as const,
        letterSpacing: 0.5,
    },
    cuisineBadge: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
    },
    cuisineBadgeText: {
        color: Colors.white,
        fontSize: 10,
        fontWeight: '600' as const,
    },
    content: {
        padding: 12,
    },
    name: {
        fontSize: 15,
        fontWeight: '700' as const,
        color: Colors.text,
        marginBottom: 8,
        lineHeight: 20,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metaText: {
        fontSize: 12,
        color: Colors.textSecondary,
        fontWeight: '500' as const,
    },
});
