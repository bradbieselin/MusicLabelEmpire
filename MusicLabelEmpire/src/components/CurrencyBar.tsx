import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../store/gameStore';
import { formatCurrency } from '../utils/formatting';

export default function CurrencyBar() {
  const cash = useGameStore((s) => s.cash);
  const hype = useGameStore((s) => s.hype);
  const diamonds = useGameStore((s) => s.diamonds);

  const cashAnim = useRef(new Animated.Value(1)).current;
  const prevCash = useRef(cash);

  useEffect(() => {
    if (cash > prevCash.current) {
      // Animate on cash increase
      Animated.sequence([
        Animated.timing(cashAnim, { toValue: 1.1, duration: 200, useNativeDriver: true }),
        Animated.timing(cashAnim, { toValue: 1.0, duration: 600, useNativeDriver: true }),
      ]).start();
    }
    prevCash.current = cash;
  }, [cash]);

  return (
    <View style={styles.container}>
      <View style={styles.item}>
        <Text style={styles.cashIcon}>$</Text>
        <Animated.Text style={[styles.value, { transform: [{ scale: cashAnim }] }]}>
          {formatCurrency(cash)}
        </Animated.Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.item}>
        <Ionicons name="flash" size={14} color="#C9A84C" />
        <Text style={styles.value}>{formatCurrency(hype)}</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.item}>
        <Ionicons name="diamond" size={14} color="#58C4DD" />
        <Text style={styles.value}>{formatCurrency(diamonds)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#1A1A2E',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#C9A84C',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cashIcon: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '700',
  },
  value: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    width: 1,
    height: 16,
    backgroundColor: '#2A2A3E',
  },
});
