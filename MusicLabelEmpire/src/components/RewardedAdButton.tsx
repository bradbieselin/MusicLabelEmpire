import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AdPlacement } from '../types/game';
import { useRewardedAd } from '../hooks/useRewardedAd';

interface RewardedAdButtonProps {
  placement: AdPlacement;
  label: string;
  onReward: () => void;
  style?: object;
}

export default function RewardedAdButton({ placement, label, onReward, style }: RewardedAdButtonProps) {
  const { showAd, isLoading, isAvailable } = useRewardedAd(placement);

  const handlePress = async () => {
    const rewarded = await showAd();
    if (rewarded) {
      onReward();
    }
  };

  return (
    <TouchableOpacity
      style={[styles.button, !isAvailable && styles.disabled, style]}
      onPress={handlePress}
      disabled={!isAvailable || isLoading}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color="#FFFFFF" />
      ) : (
        <>
          <Ionicons name="videocam" size={16} color="#FFFFFF" />
          <Text style={styles.label}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#C9A84C',
    borderRadius: 8,
    padding: 10,
    gap: 8,
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});
