import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Tag, Store } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { Deal } from '@/types/meal';

interface DealCardProps {
    deal: Deal;
    isMatched?: boolean;
}

export default React.memo(function DealCard({ deal, isMatched }: DealCardProps) {
    return (
        <View style={[styles.container, isMatched && styles.containerMatched]} testID={`deal-${deal.id}`}>
            <View style={styles.header}>
                <View style={styles.storeRow}>
                    <Store size={14} color={Colors.textSecondary} />
                    <Text style={styles.storeName}>{deal.store}</Text>
                </View>
                <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>{deal.discountPercent}% OFF</Text>
                </View>
            </View>
            <Text style={styles.itemName}>{deal.itemName}</Text>
            <View style={styles.priceRow}>
                <Text style={styles.salePrice}>${deal.salePrice.toFixed(2)}</Text>
                <Text style={styles.originalPrice}>${deal.originalPrice.toFixed(2)}</Text>
                <View style={styles.savingsBadge}>
                    <Tag size={11} color={Colors.primary} />
                    <Text style={styles.savingsText}>
                        Save ${(deal.originalPrice - deal.salePrice).toFixed(2)}
                    </Text>
                </View>
            </View>
            {isMatched && (
                <View style={styles.matchBadge}>
                    <Text style={styles.matchText}>Matches your grocery list</Text>
                </View>
            )}
            <Text style={styles.validUntil}>Valid until {new Date(deal.validUntil).toLocaleDateString()}</Text>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.surface,
        borderRadius: 14,
        padding: 14,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    containerMatched: {
        borderColor: Colors.primaryMuted,
        backgroundColor: Colors.primaryFaint,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    storeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    storeName: {
        fontSize: 13,
        fontWeight: '600' as const,
        color: Colors.textSecondary,
    },
    discountBadge: {
        backgroundColor: Colors.dangerLight,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
    },
    discountText: {
        fontSize: 11,
        fontWeight: '800' as const,
        color: Colors.danger,
    },
    itemName: {
        fontSize: 16,
        fontWeight: '700' as const,
        color: Colors.text,
        marginBottom: 8,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    salePrice: {
        fontSize: 20,
        fontWeight: '800' as const,
        color: Colors.primary,
    },
    originalPrice: {
        fontSize: 14,
        color: Colors.textMuted,
        textDecorationLine: 'line-through',
    },
    savingsBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: Colors.primaryLight,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 8,
    },
    savingsText: {
        fontSize: 11,
        fontWeight: '600' as const,
        color: Colors.primaryDark,
    },
    matchBadge: {
        backgroundColor: Colors.primaryLight,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: 'flex-start',
        marginBottom: 6,
    },
    matchText: {
        fontSize: 11,
        fontWeight: '600' as const,
        color: Colors.primaryDark,
    },
    validUntil: {
        fontSize: 11,
        color: Colors.textMuted,
    },
});
