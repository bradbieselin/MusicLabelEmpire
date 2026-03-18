import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated,
  TextInput, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../store/gameStore';
import CurrencyBar from '../components/CurrencyBar';
import OfflineIncomeModal from '../components/OfflineIncomeModal';
import { formatCurrency } from '../utils/formatting';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const [showOfflineModal, setShowOfflineModal] = useState(false);
  const [offlineAmount, setOfflineAmount] = useState(0);
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState('');

  const pulseAnim = useRef(new Animated.Value(1)).current;

  const cash = useGameStore((s) => s.cash);
  const labelName = useGameStore((s) => s.labelName);
  const labelValue = useGameStore((s) => s.labelValue);
  const catalog = useGameStore((s) => s.catalog);
  const signedArtists = useGameStore((s) => s.signedArtists);
  const dailyMissions = useGameStore((s) => s.dailyMissions);
  const upgrades = useGameStore((s) => s.upgrades);

  const collectOfflineIncome = useGameStore((s) => s.collectOfflineIncome);
  const getOfflineIncomeAmount = useGameStore((s) => s.getOfflineIncomeAmount);
  const setLabelName = useGameStore((s) => s.setLabelName);
  const completeMission = useGameStore((s) => s.completeMission);

  const pendingIncome = getOfflineIncomeAmount();
  const hasPendingIncome = pendingIncome > 100; // Show collect only if meaningful

  // Pulse animation for collect button
  useEffect(() => {
    if (hasPendingIncome) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.05, duration: 1000, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1.0, duration: 1000, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [hasPendingIncome]);

  // Check for offline income on mount
  useEffect(() => {
    const amount = getOfflineIncomeAmount();
    if (amount > 100) {
      setOfflineAmount(amount);
      setShowOfflineModal(true);
    }
  }, []);

  const handleCollect = () => {
    const income = collectOfflineIncome();
    setShowOfflineModal(false);
  };

  const handleCollectDouble = () => {
    // In real build, show rewarded ad first
    const income = collectOfflineIncome();
    // Double it
    useGameStore.setState((state) => ({
      cash: state.cash + income,
      labelValue: state.labelValue + income,
    }));
    setShowOfflineModal(false);
  };

  const handleCollectPress = () => {
    if (hasPendingIncome) {
      setOfflineAmount(pendingIncome);
      setShowOfflineModal(true);
    }
  };

  const handleNameSave = () => {
    if (tempName.trim()) {
      setLabelName(tempName.trim());
    }
    setEditingName(false);
  };

  // Build chart ticker text from catalog
  const tickerText = catalog
    .filter((s) => s.isReleased)
    .slice(0, 10)
    .map((s) => {
      const artist = signedArtists.find((a) => a.id === s.artistId);
      const pos = Object.entries(s.chartPositions)[0];
      return pos
        ? `${artist?.name || 'Unknown'} - #${pos[1]} ${pos[0]} ${s.genre}`
        : null;
    })
    .filter(Boolean)
    .join('  |  ');

  // Studio level gradient color
  const gradientColor = `hsl(${40 + upgrades.studioLevel * 8}, 70%, ${15 + upgrades.studioLevel * 3}%)`;

  return (
    <SafeAreaView style={styles.container}>
      <CurrencyBar />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Label Card */}
        <View style={[styles.labelCard, { backgroundColor: gradientColor }]}>
          <View style={styles.labelHeader}>
            {editingName ? (
              <View style={styles.nameEditRow}>
                <TextInput
                  style={styles.nameInput}
                  value={tempName}
                  onChangeText={setTempName}
                  autoFocus
                  maxLength={24}
                  placeholderTextColor="#555"
                />
                <TouchableOpacity onPress={handleNameSave}>
                  <Ionicons name="checkmark-circle" size={28} color="#C9A84C" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => {
                  setTempName(labelName);
                  setEditingName(true);
                }}
              >
                <Text style={styles.labelName}>{labelName}</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.labelValueLabel}>LABEL VALUE</Text>
          <Text style={styles.labelValueAmount}>${formatCurrency(labelValue)}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{signedArtists.length}</Text>
              <Text style={styles.statLabel}>Artists</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{catalog.length}</Text>
              <Text style={styles.statLabel}>Songs</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {catalog.filter((s) => {
                  const pos = Object.values(s.chartPositions);
                  return pos.some((p) => p <= 10);
                }).length}
              </Text>
              <Text style={styles.statLabel}>Top 10</Text>
            </View>
          </View>

          {/* Chart Ticker */}
          {tickerText ? (
            <View style={styles.tickerContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <Text style={styles.tickerText}>{tickerText}</Text>
              </ScrollView>
            </View>
          ) : (
            <View style={styles.tickerContainer}>
              <Text style={styles.tickerText}>Sign artists and release songs to see chart positions</Text>
            </View>
          )}
        </View>

        {/* Collect Button */}
        <Animated.View style={{ transform: [{ scale: hasPendingIncome ? pulseAnim : 1 }] }}>
          <TouchableOpacity
            style={[styles.collectButton, !hasPendingIncome && styles.collectButtonInactive]}
            onPress={handleCollectPress}
            disabled={!hasPendingIncome}
          >
            {hasPendingIncome ? (
              <>
                <Text style={styles.collectAmount}>${formatCurrency(pendingIncome)} waiting</Text>
                <Text style={styles.collectText}>COLLECT EARNINGS</Text>
              </>
            ) : (
              <Text style={styles.collectText}>Earning...</Text>
            )}
          </TouchableOpacity>
        </Animated.View>

        {/* Daily Missions Preview */}
        <Text style={styles.sectionTitle}>DAILY MISSIONS</Text>
        {dailyMissions.length === 0 ? (
          <View style={styles.missionCard}>
            <Text style={styles.missionEmpty}>Complete actions to unlock missions</Text>
          </View>
        ) : (
          dailyMissions.map((mission) => (
            <View key={mission.id} style={styles.missionCard}>
              <View style={styles.missionRow}>
                <View style={styles.missionInfo}>
                  <Text style={styles.missionDesc}>{mission.description}</Text>
                  <View style={styles.progressBarBg}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: `${Math.min(100, (mission.progress / mission.target) * 100)}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.missionProgress}>
                    {mission.progress}/{mission.target}
                  </Text>
                </View>
                {mission.completed ? (
                  <TouchableOpacity
                    style={styles.claimButton}
                    onPress={() => completeMission(mission.id)}
                  >
                    <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                  </TouchableOpacity>
                ) : (
                  <View style={styles.rewardBadge}>
                    <Text style={styles.rewardText}>
                      {mission.reward} {mission.rewardType === 'hype' ? '⚡' : '$'}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <OfflineIncomeModal
        visible={showOfflineModal}
        amount={offlineAmount}
        onCollect={handleCollect}
        onCollectDouble={handleCollectDouble}
        onDismiss={() => setShowOfflineModal(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D1A',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  labelCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2A2A3E',
  },
  labelHeader: {
    marginBottom: 12,
  },
  labelName: {
    color: '#C9A84C',
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 1,
  },
  nameEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nameInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    borderBottomWidth: 1,
    borderBottomColor: '#C9A84C',
    paddingVertical: 4,
  },
  labelValueLabel: {
    color: '#A0A0B0',
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 2,
  },
  labelValueAmount: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  statLabel: {
    color: '#A0A0B0',
    fontSize: 11,
    marginTop: 2,
  },
  tickerContainer: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  tickerText: {
    color: '#A0A0B0',
    fontSize: 12,
  },
  collectButton: {
    backgroundColor: '#2D5A27',
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  collectButtonInactive: {
    backgroundColor: '#1A1A2E',
    borderColor: '#2A2A3E',
  },
  collectAmount: {
    color: '#C9A84C',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  collectText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  sectionTitle: {
    color: '#A0A0B0',
    fontSize: 12,
    letterSpacing: 2,
    marginBottom: 10,
  },
  missionCard: {
    backgroundColor: '#1A1A2E',
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
  },
  missionEmpty: {
    color: '#555570',
    fontSize: 13,
    textAlign: 'center',
  },
  missionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  missionInfo: {
    flex: 1,
    marginRight: 12,
  },
  missionDesc: {
    color: '#FFFFFF',
    fontSize: 13,
    marginBottom: 6,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: '#2A2A3E',
    borderRadius: 2,
    marginBottom: 4,
  },
  progressBarFill: {
    height: 4,
    backgroundColor: '#C9A84C',
    borderRadius: 2,
  },
  missionProgress: {
    color: '#A0A0B0',
    fontSize: 11,
  },
  claimButton: {
    padding: 4,
  },
  rewardBadge: {
    backgroundColor: '#2A2A3E',
    borderRadius: 6,
    padding: 6,
    paddingHorizontal: 10,
  },
  rewardText: {
    color: '#C9A84C',
    fontSize: 12,
    fontWeight: '600',
  },
});
