import React, { useState, useMemo, useCallback, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Pressable,
    TextInput,
    Animated,
    Modal,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, X, ShoppingCart } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useMealPlan } from '@/contexts/MealPlanContext';
import { GroceryCategory } from '@/types/meal';
import { groupByCategory, CATEGORY_LABELS, CATEGORY_ICONS, getGroceryStats } from '@/utils/grocery';
import GroceryItemRow from '@/components/GroceryItemRow';

const CATEGORY_OPTIONS: { label: string; value: GroceryCategory }[] = [
    { label: 'Produce', value: 'produce' },
    { label: 'Proteins', value: 'proteins' },
    { label: 'Dairy', value: 'dairy' },
    { label: 'Pantry', value: 'pantry' },
    { label: 'Spices', value: 'spices' },
];

export default function GroceryScreen() {
    const insets = useSafeAreaInsets();
    const { groceryList, toggleGroceryItem, addCustomGroceryItem, removeGroceryItem } = useMealPlan();
    const [showAddModal, setShowAddModal] = useState(false);
    const [newItemName, setNewItemName] = useState('');
    const [newItemCategory, setNewItemCategory] = useState<GroceryCategory>('produce');
    const progressAnim = useRef(new Animated.Value(0)).current;

    const grouped = useMemo(() => groupByCategory(groceryList), [groceryList]);
    const stats = useMemo(() => getGroceryStats(groceryList), [groceryList]);

    React.useEffect(() => {
        Animated.timing(progressAnim, {
            toValue: stats.progress,
            duration: 400,
            useNativeDriver: false,
        }).start();
    }, [stats.progress, progressAnim]);

    const handleToggle = useCallback((id: string) => {
        if (Platform.OS !== 'web') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        toggleGroceryItem(id);
    }, [toggleGroceryItem]);

    const handleAddItem = useCallback(() => {
        if (newItemName.trim()) {
            addCustomGroceryItem(newItemName.trim(), newItemCategory);
            setNewItemName('');
            setNewItemCategory('produce');
            setShowAddModal(false);
            if (Platform.OS !== 'web') {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
        }
    }, [newItemName, newItemCategory, addCustomGroceryItem]);

    const progressWidth = progressAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%'],
    });

    const categories = Object.keys(grouped) as GroceryCategory[];

    return (
        <View style={[styles.screen, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.title}>Grocery List</Text>
                        <Text style={styles.subtitle}>{stats.checked} of {stats.total} items</Text>
                    </View>
                    <Pressable
                        style={styles.addBtn}
                        onPress={() => setShowAddModal(true)}
                        testID="add-grocery-btn"
                    >
                        <Plus size={20} color={Colors.white} />
                    </Pressable>
                </View>

                <View style={styles.progressContainer}>
                    <View style={styles.progressTrack}>
                        <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
                    </View>
                    <Text style={styles.progressText}>{Math.round(stats.progress * 100)}%</Text>
                </View>
            </View>

            <ScrollView
                style={styles.flex}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {groceryList.length === 0 ? (
                    <View style={styles.emptyState}>
                        <ShoppingCart size={48} color={Colors.primaryMuted} />
                        <Text style={styles.emptyTitle}>No grocery items yet</Text>
                        <Text style={styles.emptySubtitle}>
                            Generate a meal plan to automatically create your shopping list
                        </Text>
                    </View>
                ) : (
                    categories.map(cat => {
                        const items = grouped[cat];
                        if (items.length === 0) return null;
                        return (
                            <View key={cat} style={styles.categorySection}>
                                <View style={styles.categoryHeader}>
                                    <Text style={styles.categoryIcon}>{CATEGORY_ICONS[cat]}</Text>
                                    <Text style={styles.categoryLabel}>{CATEGORY_LABELS[cat]}</Text>
                                    <Text style={styles.categoryCount}>{items.length}</Text>
                                </View>
                                <View style={styles.categoryItems}>
                                    {items.map(item => (
                                        <GroceryItemRow
                                            key={item.id}
                                            item={item}
                                            onToggle={handleToggle}
                                            onRemove={removeGroceryItem}
                                        />
                                    ))}
                                </View>
                            </View>
                        );
                    })
                )}
            </ScrollView>

            <Modal
                visible={showAddModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowAddModal(false)}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={styles.modalOverlay}
                >
                    <Pressable style={styles.modalBackdrop} onPress={() => setShowAddModal(false)} />
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Add Item</Text>
                            <Pressable onPress={() => setShowAddModal(false)}>
                                <X size={22} color={Colors.textSecondary} />
                            </Pressable>
                        </View>

                        <TextInput
                            style={styles.modalInput}
                            placeholder="Item name"
                            placeholderTextColor={Colors.textMuted}
                            value={newItemName}
                            onChangeText={setNewItemName}
                            autoFocus
                            testID="add-item-input"
                        />

                        <Text style={styles.modalLabel}>Category</Text>
                        <View style={styles.modalChipRow}>
                            {CATEGORY_OPTIONS.map(c => (
                                <Pressable
                                    key={c.value}
                                    style={[styles.modalChip, newItemCategory === c.value && styles.modalChipActive]}
                                    onPress={() => setNewItemCategory(c.value)}
                                >
                                    <Text style={[styles.modalChipText, newItemCategory === c.value && styles.modalChipTextActive]}>
                                        {c.label}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>

                        <Pressable
                            style={[styles.modalAddBtn, !newItemName.trim() && styles.modalAddBtnDisabled]}
                            onPress={handleAddItem}
                            disabled={!newItemName.trim()}
                            testID="confirm-add-item"
                        >
                            <Text style={styles.modalAddBtnText}>Add to List</Text>
                        </Pressable>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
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
    header: {
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 16,
        backgroundColor: Colors.background,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 14,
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
    addBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    progressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    progressTrack: {
        flex: 1,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.borderLight,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 4,
        backgroundColor: Colors.primary,
    },
    progressText: {
        fontSize: 13,
        fontWeight: '700' as const,
        color: Colors.primary,
        minWidth: 36,
        textAlign: 'right',
    },
    scrollContent: {
        paddingBottom: 30,
    },
    categorySection: {
        marginBottom: 4,
    },
    categoryHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: Colors.surfaceSecondary,
    },
    categoryIcon: {
        fontSize: 16,
    },
    categoryLabel: {
        fontSize: 14,
        fontWeight: '700' as const,
        color: Colors.text,
        flex: 1,
    },
    categoryCount: {
        fontSize: 12,
        fontWeight: '600' as const,
        color: Colors.textMuted,
        backgroundColor: Colors.borderLight,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        overflow: 'hidden',
    },
    categoryItems: {
        backgroundColor: Colors.surface,
    },
    emptyState: {
        alignItems: 'center',
        paddingTop: 80,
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
    modalOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    modalBackdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: Colors.overlay,
    },
    modalContent: {
        backgroundColor: Colors.surface,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 24,
        paddingBottom: 40,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700' as const,
        color: Colors.text,
    },
    modalInput: {
        backgroundColor: Colors.surfaceSecondary,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 15,
        color: Colors.text,
        borderWidth: 1,
        borderColor: Colors.border,
        marginBottom: 16,
    },
    modalLabel: {
        fontSize: 12,
        fontWeight: '700' as const,
        color: Colors.textSecondary,
        marginBottom: 8,
        textTransform: 'uppercase' as const,
        letterSpacing: 0.5,
    },
    modalChipRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginBottom: 20,
    },
    modalChip: {
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: Colors.surfaceSecondary,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    modalChipActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    modalChipText: {
        fontSize: 13,
        fontWeight: '500' as const,
        color: Colors.textSecondary,
    },
    modalChipTextActive: {
        color: Colors.white,
    },
    modalAddBtn: {
        backgroundColor: Colors.primary,
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: 'center',
    },
    modalAddBtnDisabled: {
        opacity: 0.5,
    },
    modalAddBtnText: {
        fontSize: 16,
        fontWeight: '700' as const,
        color: Colors.white,
    },
});
