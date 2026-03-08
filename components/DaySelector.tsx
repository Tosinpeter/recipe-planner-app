import React, { useRef, useEffect } from 'react';
import { Text, StyleSheet, Pressable, ScrollView, Animated } from 'react-native';
import Colors from '@/constants/colors';
import { DAYS_OF_WEEK } from '@/types/meal';

interface DaySelectorProps {
    selectedDay: number;
    onSelect: (index: number) => void;
}

function DayPill({ day, index, isSelected, onSelect }: {
    day: string;
    index: number;
    isSelected: boolean;
    onSelect: (i: number) => void;
}) {
    const animValue = useRef(new Animated.Value(isSelected ? 1 : 0)).current;

    useEffect(() => {
        Animated.timing(animValue, {
            toValue: isSelected ? 1 : 0,
            duration: 200,
            useNativeDriver: false,
        }).start();
    }, [isSelected, animValue]);

    const bgColor = animValue.interpolate({
        inputRange: [0, 1],
        outputRange: [Colors.surfaceSecondary, Colors.primary],
    });

    const textColor = animValue.interpolate({
        inputRange: [0, 1],
        outputRange: [Colors.textSecondary, Colors.white],
    });

    return (
        <Pressable onPress={() => onSelect(index)} testID={`day-${index}`}>
            <Animated.View style={[styles.pill, { backgroundColor: bgColor }]}>
                <Text style={[styles.pillAbbr, { color: isSelected ? Colors.white : Colors.textMuted }]}>
                    {day.slice(0, 3).toUpperCase()}
                </Text>
                <Animated.Text style={[styles.pillDay, { color: textColor }]}>
                    {day.slice(0, 3)}
                </Animated.Text>
            </Animated.View>
        </Pressable>
    );
}

export default React.memo(function DaySelector({ selectedDay, onSelect }: DaySelectorProps) {
    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            style={styles.container}
        >
            {DAYS_OF_WEEK.map((day, index) => (
                <DayPill
                    key={day}
                    day={day}
                    index={index}
                    isSelected={selectedDay === index}
                    onSelect={onSelect}
                />
            ))}
        </ScrollView>
    );
});

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    scrollContent: {
        paddingHorizontal: 20,
        gap: 8,
    },
    pill: {
        width: 56,
        height: 68,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
    },
    pillAbbr: {
        fontSize: 9,
        fontWeight: '600' as const,
        letterSpacing: 0.5,
    },
    pillDay: {
        fontSize: 15,
        fontWeight: '700' as const,
    },
});
