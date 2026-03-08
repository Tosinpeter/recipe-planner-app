import React, { useState, useRef, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    Pressable,
    ActivityIndicator,
    Animated,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Sparkles, Send, BookmarkPlus, ChevronDown, ChevronUp } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useMealPlan } from '@/contexts/MealPlanContext';
import { DAYS_OF_WEEK, CUISINE_OPTIONS, DIET_OPTIONS, BUDGET_OPTIONS, MealPreferences } from '@/types/meal';
import DaySelector from '@/components/DaySelector';
import MealCard from '@/components/MealCard';

export default function PlanScreen() {
    const insets = useSafeAreaInsets();
    const {
        currentPlan,
        selectedDay,
        setSelectedDay,
        preferences,
        setPreferences,
        generatePlan,
        isGenerating,
        generateError,
        savePlan,
        isLoading,
    } = useMealPlan();
    const [prompt, setPrompt] = useState('');
    const [showPreferences, setShowPreferences] = useState(false);
    const prefsAnim = useRef(new Animated.Value(0)).current;
    const btnScale = useRef(new Animated.Value(1)).current;

    const togglePreferences = useCallback(() => {
        const toValue = showPreferences ? 0 : 1;
        setShowPreferences(!showPreferences);
        Animated.timing(prefsAnim, {
            toValue,
            duration: 300,
            useNativeDriver: false,
        }).start();
    }, [showPreferences, prefsAnim]);

    const handleGenerate = useCallback(() => {
        if (Platform.OS !== 'web') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        Animated.sequence([
            Animated.timing(btnScale, { toValue: 0.95, duration: 60, useNativeDriver: true }),
            Animated.timing(btnScale, { toValue: 1, duration: 60, useNativeDriver: true }),
        ]).start();
        generatePlan(prompt.trim() || undefined);
        setPrompt('');
    }, [prompt, generatePlan, btnScale]);

    const handleSave = useCallback(() => {
        if (Platform.OS !== 'web') {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        savePlan();
    }, [savePlan]);

    const dayPlan = currentPlan?.days[selectedDay];

    const prefsHeight = prefsAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 280],
    });

    const updatePref = useCallback(<K extends keyof MealPreferences>(key: K, value: MealPreferences[K]) => {
        setPreferences({ ...preferences, [key]: value });
    }, [preferences, setPreferences]);

    if (isLoading) {
        return (
            <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <View style={styles.screen}>
            <LinearGradient
                colors={[Colors.primaryFaint, Colors.background]}
                style={[styles.headerGradient, { paddingTop: insets.top + 12 }]}
            >
                <View style={styles.headerRow}>
                    <View>
                        <Text style={styles.greeting}>Weekly Meal Plan</Text>
                        <Text style={styles.subGreeting}>
                            {currentPlan ? currentPlan.name : 'Generate your personalized plan'}
                        </Text>
                    </View>
                    {currentPlan && (
                        <Pressable onPress={handleSave} style={styles.saveBtn} testID="save-plan-btn">
                            <BookmarkPlus size={20} color={Colors.primary} />
                        </Pressable>
                    )}
                </View>

                <View style={styles.inputRow}>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. Plan high-protein Nigerian meals..."
                        placeholderTextColor={Colors.textMuted}
                        value={prompt}
                        onChangeText={setPrompt}
                        multiline={false}
                        returnKeyType="send"
                        onSubmitEditing={handleGenerate}
                        testID="plan-prompt-input"
                    />
                    <Animated.View style={{ transform: [{ scale: btnScale }] }}>
                        <Pressable
                            style={[styles.sendBtn, isGenerating && styles.sendBtnDisabled]}
                            onPress={handleGenerate}
                            disabled={isGenerating}
                            testID="generate-btn"
                        >
                            {isGenerating ? (
                                <ActivityIndicator size="small" color={Colors.white} />
                            ) : (
                                <Send size={18} color={Colors.white} />
                            )}
                        </Pressable>
                    </Animated.View>
                </View>

                <Pressable style={styles.prefsToggle} onPress={togglePreferences} testID="prefs-toggle">
                    <Sparkles size={14} color={Colors.primary} />
                    <Text style={styles.prefsToggleText}>Preferences</Text>
                    {showPreferences ? (
                        <ChevronUp size={16} color={Colors.primary} />
                    ) : (
                        <ChevronDown size={16} color={Colors.primary} />
                    )}
                </Pressable>

                <Animated.View style={[styles.prefsContainer, { maxHeight: prefsHeight, overflow: 'hidden' }]}>
                    <View style={styles.prefSection}>
                        <Text style={styles.prefLabel}>Servings: {preferences.people}</Text>
                        <View style={styles.chipRow}>
                            {[1, 2, 3, 4, 5, 6].map(n => (
                                <Pressable
                                    key={n}
                                    style={[styles.chip, preferences.people === n && styles.chipActive]}
                                    onPress={() => updatePref('people', n)}
                                >
                                    <Text style={[styles.chipText, preferences.people === n && styles.chipTextActive]}>{n}</Text>
                                </Pressable>
                            ))}
                        </View>
                    </View>

                    <View style={styles.prefSection}>
                        <Text style={styles.prefLabel}>Diet</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <View style={styles.chipRow}>
                                {DIET_OPTIONS.map(d => (
                                    <Pressable
                                        key={d.value}
                                        style={[styles.chip, preferences.diet === d.value && styles.chipActive]}
                                        onPress={() => updatePref('diet', d.value)}
                                    >
                                        <Text style={[styles.chipText, preferences.diet === d.value && styles.chipTextActive]}>{d.label}</Text>
                                    </Pressable>
                                ))}
                            </View>
                        </ScrollView>
                    </View>

                    <View style={styles.prefSection}>
                        <Text style={styles.prefLabel}>Budget</Text>
                        <View style={styles.chipRow}>
                            {BUDGET_OPTIONS.map(b => (
                                <Pressable
                                    key={b.value}
                                    style={[styles.chip, preferences.budget === b.value && styles.chipActive]}
                                    onPress={() => updatePref('budget', b.value)}
                                >
                                    <Text style={[styles.chipText, preferences.budget === b.value && styles.chipTextActive]}>{b.label}</Text>
                                </Pressable>
                            ))}
                        </View>
                    </View>

                    <View style={styles.prefSection}>
                        <Text style={styles.prefLabel}>Cuisine</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <View style={styles.chipRow}>
                                {CUISINE_OPTIONS.map(c => (
                                    <Pressable
                                        key={c.value}
                                        style={[styles.chip, preferences.cuisine === c.value && styles.chipActive]}
                                        onPress={() => updatePref('cuisine', c.value)}
                                    >
                                        <Text style={[styles.chipText, preferences.cuisine === c.value && styles.chipTextActive]}>{c.label}</Text>
                                    </Pressable>
                                ))}
                            </View>
                        </ScrollView>
                    </View>
                </Animated.View>
            </LinearGradient>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.flex}
            >
                <ScrollView
                    style={styles.flex}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {generateError && (
                        <View style={styles.errorBanner}>
                            <Text style={styles.errorText}>Failed to generate plan. Please try again.</Text>
                        </View>
                    )}

                    {isGenerating && (
                        <View style={styles.generatingBanner}>
                            <ActivityIndicator size="small" color={Colors.primary} />
                            <Text style={styles.generatingText}>AI is crafting your meal plan...</Text>
                        </View>
                    )}

                    {currentPlan && (
                        <>
                            <DaySelector selectedDay={selectedDay} onSelect={setSelectedDay} />

                            <View style={styles.dayHeader}>
                                <Text style={styles.dayTitle}>{DAYS_OF_WEEK[selectedDay]}</Text>
                                <Text style={styles.daySubtitle}>
                                    {[dayPlan?.breakfast, dayPlan?.lunch, dayPlan?.dinner].filter(Boolean).length} meals planned
                                </Text>
                            </View>

                            <View style={styles.mealsContainer}>
                                {dayPlan?.breakfast && (
                                    <MealCard recipe={dayPlan.breakfast} mealLabel="Breakfast" />
                                )}
                                {dayPlan?.lunch && (
                                    <MealCard recipe={dayPlan.lunch} mealLabel="Lunch" />
                                )}
                                {dayPlan?.dinner && (
                                    <MealCard recipe={dayPlan.dinner} mealLabel="Dinner" />
                                )}
                                {!dayPlan?.breakfast && !dayPlan?.lunch && !dayPlan?.dinner && (
                                    <View style={styles.emptyDay}>
                                        <Text style={styles.emptyDayText}>No meals planned for this day</Text>
                                    </View>
                                )}
                            </View>
                        </>
                    )}

                    {!currentPlan && !isGenerating && (
                        <View style={styles.emptyState}>
                            <Sparkles size={48} color={Colors.primaryMuted} />
                            <Text style={styles.emptyTitle}>No meal plan yet</Text>
                            <Text style={styles.emptySubtitle}>
                                Type a prompt or tap generate to create your first weekly meal plan
                            </Text>
                        </View>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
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
    loadingContainer: {
        flex: 1,
        backgroundColor: Colors.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerGradient: {
        paddingHorizontal: 20,
        paddingBottom: 12,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 14,
    },
    greeting: {
        fontSize: 26,
        fontWeight: '800' as const,
        color: Colors.text,
        letterSpacing: -0.5,
    },
    subGreeting: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    saveBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 10,
    },
    input: {
        flex: 1,
        backgroundColor: Colors.surface,
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 14,
        color: Colors.text,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    sendBtn: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sendBtnDisabled: {
        opacity: 0.6,
    },
    prefsToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'flex-start',
        paddingVertical: 4,
    },
    prefsToggleText: {
        fontSize: 13,
        fontWeight: '600' as const,
        color: Colors.primary,
    },
    prefsContainer: {
        marginTop: 8,
    },
    prefSection: {
        marginBottom: 12,
    },
    prefLabel: {
        fontSize: 12,
        fontWeight: '700' as const,
        color: Colors.textSecondary,
        marginBottom: 6,
        textTransform: 'uppercase' as const,
        letterSpacing: 0.5,
    },
    chipRow: {
        flexDirection: 'row',
        gap: 6,
        flexWrap: 'wrap',
    },
    chip: {
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    chipActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    chipText: {
        fontSize: 13,
        fontWeight: '500' as const,
        color: Colors.textSecondary,
    },
    chipTextActive: {
        color: Colors.white,
    },
    scrollContent: {
        paddingBottom: 30,
    },
    errorBanner: {
        backgroundColor: Colors.dangerLight,
        marginHorizontal: 20,
        marginBottom: 12,
        padding: 12,
        borderRadius: 10,
    },
    errorText: {
        fontSize: 13,
        color: Colors.danger,
        fontWeight: '500' as const,
    },
    generatingBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: Colors.primaryLight,
        marginHorizontal: 20,
        marginBottom: 12,
        padding: 14,
        borderRadius: 12,
    },
    generatingText: {
        fontSize: 14,
        color: Colors.primaryDark,
        fontWeight: '600' as const,
    },
    dayHeader: {
        paddingHorizontal: 20,
        marginBottom: 14,
    },
    dayTitle: {
        fontSize: 20,
        fontWeight: '700' as const,
        color: Colors.text,
    },
    daySubtitle: {
        fontSize: 13,
        color: Colors.textMuted,
        marginTop: 2,
    },
    mealsContainer: {
        paddingHorizontal: 20,
    },
    emptyDay: {
        padding: 30,
        alignItems: 'center',
    },
    emptyDayText: {
        fontSize: 14,
        color: Colors.textMuted,
    },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
        paddingHorizontal: 40,
        gap: 12,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '700' as const,
        color: Colors.text,
    },
    emptySubtitle: {
        fontSize: 14,
        color: Colors.textMuted,
        textAlign: 'center',
        lineHeight: 20,
    },
});
