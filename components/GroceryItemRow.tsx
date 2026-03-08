import React, { useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { Check, Trash2 } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { GroceryItem } from '@/types/meal';

interface GroceryItemRowProps {
    item: GroceryItem;
    onToggle: (id: string) => void;
    onRemove: (id: string) => void;
}

export default React.memo(function GroceryItemRow({ item, onToggle, onRemove }: GroceryItemRowProps) {
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const handleToggle = () => {
        Animated.sequence([
            Animated.timing(scaleAnim, { toValue: 0.95, duration: 80, useNativeDriver: true }),
            Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
        ]).start();
        onToggle(item.id);
    };

    return (
        <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }] }]}>
            <Pressable style={styles.row} onPress={handleToggle} testID={`grocery-${item.id}`}>
                <View style={[styles.checkbox, item.checked && styles.checkboxChecked]}>
                    {item.checked && <Check size={14} color={Colors.white} strokeWidth={3} />}
                </View>
                <View style={styles.info}>
                    <Text style={[styles.name, item.checked && styles.nameChecked]} numberOfLines={1}>
                        {item.name}
                    </Text>
                    <Text style={styles.amount}>
                        {item.amount} {item.unit}
                    </Text>
                </View>
                {item.isCustom && (
                    <Pressable onPress={() => onRemove(item.id)} hitSlop={10} style={styles.deleteBtn}>
                        <Trash2 size={16} color={Colors.danger} />
                    </Pressable>
                )}
            </Pressable>
        </Animated.View>
    );
});

const styles = StyleSheet.create({
    container: {
        marginBottom: 2,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 16,
        gap: 12,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: Colors.border,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.surface,
    },
    checkboxChecked: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 15,
        fontWeight: '500' as const,
        color: Colors.text,
    },
    nameChecked: {
        textDecorationLine: 'line-through',
        color: Colors.textMuted,
    },
    amount: {
        fontSize: 12,
        color: Colors.textMuted,
        marginTop: 1,
    },
    deleteBtn: {
        padding: 4,
    },
});
