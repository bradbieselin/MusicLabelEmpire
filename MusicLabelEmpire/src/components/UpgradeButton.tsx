import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

interface UpgradeButtonProps {
  label: string;
  cost: number;
  affordable: boolean;
  onPress: () => void;
}

export default function UpgradeButton({ label, cost, affordable, onPress }: UpgradeButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.button, affordable ? styles.affordable : styles.locked]}
      onPress={onPress}
      disabled={!affordable}
    >
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.cost}>${cost.toLocaleString()}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  affordable: {
    backgroundColor: '#2D5A27',
  },
  locked: {
    backgroundColor: '#2A2A3E',
    opacity: 0.5,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  cost: {
    color: '#C9A84C',
    fontSize: 12,
    marginTop: 4,
  },
});
