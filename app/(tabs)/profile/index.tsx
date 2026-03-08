import React, { useCallback, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Pressable,
    Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
    User,
    BookmarkCheck,
    Trash2,
    ChefHat,
    Flame,
    Clock,
    Calendar,
    Settings,
} from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useMealPlan } from '@/contexts/MealPlanContext';
import { DIET_OPTIONS, CUISINE_OPTIONS, BUDGET_OPTIONS } from '@/types/meal';

export default function ProfileScreen() {
    const insets = useSafeAreaInsets();
    const {
        currentPlan,
        savedPlans,
        preferences,
        loadPlan,
        deleteSavedPlan,
        allRecipes,
        groceryList,
    } = useMealPlan();

    const stats = useMemo(() => {
        const totalRecipes = allRecipes.length;
        const totalCalories = currentPlan
            ? currentPlan.days.reduce((sum, day) => {
                return sum + (day.breakfast?.calories ?? 0) + (day.lunch?.calories ?? 0) + (day.dinner?.calories ?? 0);
            }, 0)
            : 0;
        const avgCookTime = allRecipes.length > 0
            ? Math.round(allRecipes.reduce((sum, r) => sum + r.cookingTime, 0) / allRecipes.length)
            : 0;
        const groceryItems = groceryList.length;
        const checkedItems = groceryList.filter(g => g.checked).length;

        return { totalRecipes, totalCalories, avgCookTime, groceryItems, checkedItems };
    }, [allRecipes, currentPlan, groceryList]);

    const dietLabel = DIET_OPTIONS.find(d => d.value === preferences.diet)?.label ?? 'Balanced';
    const cuisineLabel = CUISINE_OPTIONS.find(c => c.value === preferences.cuisine)?.label ?? 'Mixed';
    const budgetLabel = BUDGET_OPTIONS.find(b => b.value === preferences.budget)?.label ?? 'Moderate';

    const handleDeletePlan = useCallback((planId: string) => {
        Alert.alert(
            'Delete Plan',
            'Are you sure you want to delete this saved plan?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => deleteSavedPlan(planId) },
            ]
        );
    }, [deleteSavedPlan]);

    return (
        <View style={[styles.screen, { paddingTop: insets.top }]}>
            <ScrollView
                style={styles.flex}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.profileHeader}>
                    <View style={styles.avatar}>
                        <User size={32} color={Colors.primary} />
                    </View>
                    <Text style={styles.profileName}>Meal Planner</Text>
                    <Text style={styles.profileSub}>Your personalized nutrition hub</Text>
                </View>

                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <ChefHat size={20} color={Colors.primary} />
                        <Text style={styles.statValue}>{stats.totalRecipes}</Text>
                        <Text style={styles.statLabel}>Recipes</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Flame size={20} color={Colors.accent} />
                        <Text style={styles.statValue}>{stats.totalCalories.toLocaleString()}</Text>
                        <Text style={styles.statLabel}>Week Cal</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Clock size={20} color={Colors.textSecondary} />
                        <Text style={styles.statValue}>{stats.avgCookTime}m</Text>
                        <Text style={styles.statLabel}>Avg Cook</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Settings size={16} color={Colors.textSecondary} />
                        <Text style={styles.sectionTitle}>Current Preferences</Text>
                    </View>
                    <View style={styles.prefsCard}>
                        <View style={styles.prefRow}>
                            <Text style={styles.prefKey}>Servings</Text>
                            <Text style={styles.prefValue}>{preferences.people} people</Text>
                        </View>
                        <View style={styles.prefDivider} />
                        <View style={styles.prefRow}>
                            <Text style={styles.prefKey}>Diet</Text>
                            <Text style={styles.prefValue}>{dietLabel}</Text>
                        </View>
                        <View style={styles.prefDivider} />
                        <View style={styles.prefRow}>
                            <Text style={styles.prefKey}>Budget</Text>
                            <Text style={styles.prefValue}>{budgetLabel}</Text>
                        </View>
                        <View style={styles.prefDivider} />
                        <View style={styles.prefRow}>
                            <Text style={styles.prefKey}>Cuisine</Text>
                            <Text style={styles.prefValue}>{cuisineLabel}</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <BookmarkCheck size={16} color={Colors.textSecondary} />
                        <Text style={styles.sectionTitle}>Saved Plans</Text>
                        <Text style={styles.sectionCount}>{savedPlans.length}</Text>
                    </View>

                    {savedPlans.length === 0 ? (
                        <View style={styles.emptySection}>
                            <Text style={styles.emptySectionText}>
                                No saved plans yet. Save your current plan from the Plan tab!
                            </Text>
                        </View>
                    ) : (
                        savedPlans.map(plan => (
                            <View key={plan.id} style={styles.savedPlanCard}>
                                <Pressable
                                    style={styles.savedPlanContent}
                                    onPress={() => loadPlan(plan)}
                                >
                                    <Calendar size={16} color={Colors.primary} />
                                    <View style={styles.savedPlanInfo}>
                                        <Text style={styles.savedPlanName}>{plan.name}</Text>
                                        <Text style={styles.savedPlanDate}>
                                            {new Date(plan.createdAt).toLocaleDateString()}
                                        </Text>
                                    </View>
                                </Pressable>
                                <Pressable
                                    style={styles.deletePlanBtn}
                                    onPress={() => handleDeletePlan(plan.id)}
                                >
                                    <Trash2 size={16} color={Colors.danger} />
                                </Pressable>
                            </View>
                        ))
                    )}
                </View>

                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Shopping Progress</Text>
                    </View>
                    <View style={styles.prefsCard}>
                        <View style={styles.prefRow}>
                            <Text style={styles.prefKey}>Total Items</Text>
                            <Text style={styles.prefValue}>{stats.groceryItems}</Text>
                        </View>
                        <View style={styles.prefDivider} />
                        <View style={styles.prefRow}>
                            <Text style={styles.prefKey}>Completed</Text>
                            <Text style={[styles.prefValue, { color: Colors.primary }]}>{stats.checkedItems}</Text>
                        </View>
                        <View style={styles.prefDivider} />
                        <View style={styles.prefRow}>
                            <Text style={styles.prefKey}>Remaining</Text>
                            <Text style={styles.prefValue}>{stats.groceryItems - stats.checkedItems}</Text>
                        </View>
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
    scrollContent: {
        paddingBottom: 30,
    },
    profileHeader: {
        alignItems: 'center',
        paddingTop: 20,
        paddingBottom: 24,
    },
    avatar: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: Colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    profileName: {
        fontSize: 22,
        fontWeight: '800' as const,
        color: Colors.text,
    },
    profileSub: {
        fontSize: 13,
        color: Colors.textMuted,
        marginTop: 2,
    },
    statsGrid: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 10,
        marginBottom: 24,
    },
    statCard: {
        flex: 1,
        backgroundColor: Colors.surface,
        borderRadius: 14,
        padding: 14,
        alignItems: 'center',
        gap: 6,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    statValue: {
        fontSize: 20,
        fontWeight: '800' as const,
        color: Colors.text,
    },
    statLabel: {
        fontSize: 11,
        color: Colors.textMuted,
        fontWeight: '500' as const,
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 10,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700' as const,
        color: Colors.text,
        flex: 1,
    },
    sectionCount: {
        fontSize: 12,
        fontWeight: '600' as const,
        color: Colors.textMuted,
        backgroundColor: Colors.borderLight,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        overflow: 'hidden',
    },
    prefsCard: {
        backgroundColor: Colors.surface,
        borderRadius: 14,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    prefRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    prefKey: {
        fontSize: 14,
        color: Colors.textSecondary,
    },
    prefValue: {
        fontSize: 14,
        fontWeight: '600' as const,
        color: Colors.text,
    },
    prefDivider: {
        height: 1,
        backgroundColor: Colors.borderLight,
        marginHorizontal: 16,
    },
    emptySection: {
        backgroundColor: Colors.surfaceSecondary,
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
    },
    emptySectionText: {
        fontSize: 13,
        color: Colors.textMuted,
        textAlign: 'center',
    },
    savedPlanCard: {
        backgroundColor: Colors.surface,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        borderWidth: 1,
        borderColor: Colors.borderLight,
        overflow: 'hidden',
    },
    savedPlanContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 14,
    },
    savedPlanInfo: {
        flex: 1,
    },
    savedPlanName: {
        fontSize: 14,
        fontWeight: '600' as const,
        color: Colors.text,
    },
    savedPlanDate: {
        fontSize: 12,
        color: Colors.textMuted,
        marginTop: 1,
    },
    deletePlanBtn: {
        paddingHorizontal: 14,
        paddingVertical: 14,
    },
});
