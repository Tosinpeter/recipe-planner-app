import React, { useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TrendingDown, MapPin, Store, DollarSign } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useMealPlan } from '@/contexts/MealPlanContext';
import { MOCK_DEALS, MOCK_STORE_PLANS } from '@/mocks/sampleData';
import DealCard from '@/components/DealCard';

export default function DealsScreen() {
    const insets = useSafeAreaInsets();
    const { groceryList } = useMealPlan();

    const groceryNames = useMemo(() =>
        groceryList.map(g => g.name.toLowerCase()),
        [groceryList]
    );

    const matchedDeals = useMemo(() =>
        MOCK_DEALS.filter(deal => {
            const dealWords = deal.itemName.toLowerCase().split(' ');
            return groceryNames.some(name =>
                dealWords.some(word => name.includes(word) || word.includes(name.split(' ')[0]))
            );
        }),
        [groceryNames]
    );

    const totalSavings = useMemo(() =>
        MOCK_STORE_PLANS.reduce((sum, sp) => sum + sp.estimatedSavings, 0),
        []
    );

    const bestStore = useMemo(() =>
        MOCK_STORE_PLANS.reduce((best, sp) =>
            sp.estimatedSavings > best.estimatedSavings ? sp : best,
            MOCK_STORE_PLANS[0]
        ),
        []
    );

    return (
        <View style={[styles.screen, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <Text style={styles.title}>Weekly Deals</Text>
                <Text style={styles.subtitle}>Powered by Flipp deal feeds</Text>
            </View>

            <ScrollView
                style={styles.flex}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.savingsCard}>
                    <View style={styles.savingsHeader}>
                        <TrendingDown size={20} color={Colors.primary} />
                        <Text style={styles.savingsTitle}>Smart Shopping Summary</Text>
                    </View>
                    <View style={styles.savingsRow}>
                        <View style={styles.savingsStat}>
                            <Text style={styles.savingsAmount}>${totalSavings.toFixed(2)}</Text>
                            <Text style={styles.savingsLabel}>Estimated savings</Text>
                        </View>
                        <View style={styles.savingsDivider} />
                        <View style={styles.savingsStat}>
                            <Text style={styles.savingsAmount}>{matchedDeals.length}</Text>
                            <Text style={styles.savingsLabel}>Matching deals</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.recommendationCard}>
                    <View style={styles.recommendIcon}>
                        <Store size={18} color={Colors.white} />
                    </View>
                    <View style={styles.recommendContent}>
                        <Text style={styles.recommendTitle}>Best Store This Week</Text>
                        <Text style={styles.recommendStore}>{bestStore.store}</Text>
                        <Text style={styles.recommendReason}>
                            Save ${bestStore.estimatedSavings.toFixed(2)} on {bestStore.items.length} items
                        </Text>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>Best Store Plan</Text>
                <Text style={styles.sectionSubtitle}>Optimized shopping by store</Text>

                {MOCK_STORE_PLANS.map((sp) => (
                    <View key={sp.store} style={styles.storePlanCard}>
                        <View style={styles.storePlanHeader}>
                            <View style={[styles.storeDot, { backgroundColor: sp.storeColor }]} />
                            <Text style={styles.storePlanName}>{sp.store}</Text>
                            <View style={styles.storeSavings}>
                                <DollarSign size={12} color={Colors.primary} />
                                <Text style={styles.storeSavingsText}>Save ${sp.estimatedSavings.toFixed(2)}</Text>
                            </View>
                        </View>
                        <View style={styles.storeItemsRow}>
                            {sp.items.map((item, i) => (
                                <View key={i} style={styles.storeItemTag}>
                                    <Text style={styles.storeItemText}>{item}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                ))}

                <View style={styles.mapPlaceholder}>
                    <MapPin size={24} color={Colors.textMuted} />
                    <Text style={styles.mapPlaceholderText}>
                        Map integration coming soon — see nearest stores with the best deals
                    </Text>
                </View>

                <Text style={styles.sectionTitle}>All Deals This Week</Text>
                <Text style={styles.sectionSubtitle}>
                    {matchedDeals.length > 0 ? `${matchedDeals.length} deals match your list` : 'Browse current deals'}
                </Text>

                {matchedDeals.length > 0 && (
                    <>
                        <Text style={styles.dealGroupLabel}>Matched to Your List</Text>
                        {matchedDeals.map(deal => (
                            <DealCard key={deal.id} deal={deal} isMatched />
                        ))}
                    </>
                )}

                <Text style={styles.dealGroupLabel}>All Available Deals</Text>
                {MOCK_DEALS.filter(d => !matchedDeals.find(m => m.id === d.id)).map(deal => (
                    <DealCard key={deal.id} deal={deal} />
                ))}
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
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 30,
        paddingTop: 8,
    },
    savingsCard: {
        backgroundColor: Colors.primaryFaint,
        borderRadius: 16,
        padding: 18,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: Colors.primaryMuted,
    },
    savingsHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 14,
    },
    savingsTitle: {
        fontSize: 15,
        fontWeight: '700' as const,
        color: Colors.primaryDark,
    },
    savingsRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    savingsStat: {
        flex: 1,
        alignItems: 'center',
    },
    savingsAmount: {
        fontSize: 28,
        fontWeight: '800' as const,
        color: Colors.primary,
    },
    savingsLabel: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    savingsDivider: {
        width: 1,
        height: 40,
        backgroundColor: Colors.primaryMuted,
    },
    recommendationCard: {
        backgroundColor: Colors.primary,
        borderRadius: 14,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        marginBottom: 20,
    },
    recommendIcon: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    recommendContent: {
        flex: 1,
    },
    recommendTitle: {
        fontSize: 11,
        fontWeight: '600' as const,
        color: 'rgba(255,255,255,0.75)',
        textTransform: 'uppercase' as const,
        letterSpacing: 0.5,
    },
    recommendStore: {
        fontSize: 20,
        fontWeight: '800' as const,
        color: Colors.white,
    },
    recommendReason: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.85)',
        marginTop: 2,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700' as const,
        color: Colors.text,
        marginBottom: 2,
    },
    sectionSubtitle: {
        fontSize: 13,
        color: Colors.textMuted,
        marginBottom: 12,
    },
    storePlanCard: {
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: 14,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    storePlanHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 10,
    },
    storeDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    storePlanName: {
        fontSize: 15,
        fontWeight: '700' as const,
        color: Colors.text,
        flex: 1,
    },
    storeSavings: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        backgroundColor: Colors.primaryLight,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
    },
    storeSavingsText: {
        fontSize: 12,
        fontWeight: '600' as const,
        color: Colors.primaryDark,
    },
    storeItemsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    storeItemTag: {
        backgroundColor: Colors.surfaceSecondary,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    storeItemText: {
        fontSize: 12,
        color: Colors.textSecondary,
        fontWeight: '500' as const,
    },
    mapPlaceholder: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: Colors.surfaceSecondary,
        padding: 16,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: Colors.border,
        borderStyle: 'dashed',
    },
    mapPlaceholderText: {
        flex: 1,
        fontSize: 13,
        color: Colors.textMuted,
        lineHeight: 18,
    },
    dealGroupLabel: {
        fontSize: 13,
        fontWeight: '700' as const,
        color: Colors.textSecondary,
        textTransform: 'uppercase' as const,
        letterSpacing: 0.5,
        marginBottom: 8,
        marginTop: 8,
    },
});
