import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../store/gameStore';
import { LabelUpgrades } from '../types/game';
import { UPGRADE_CONFIGS } from '../constants/upgrades';
import { formatCurrency, formatTime } from '../utils/formatting';
import { getUpgradeCost } from '../utils/calculations';

type EmpireTab = 'upgrades' | 'missions' | 'events' | 'leaderboard';

// Fake leaderboard data
const FAKE_PLAYERS = Array.from({ length: 99 }, (_, i) => ({
  rank: i + 1,
  username: [
    'MogulMike', 'StarFactory', 'VinylQueen', 'BeatDropKing', 'NeonLabel',
    'GoldRecord', 'ChartTopper', 'SoundEmpire', 'MixMaster', 'TrackStar',
    'HitMaker99', 'PlatiPress', 'WaxWorks', 'TuneForge', 'RhythmLord',
    'BassKingXO', 'MelodyHQ', 'GrooveCity', 'SonicBoss', 'WaveRider',
  ][i % 20] + (i > 19 ? `_${i}` : ''),
  labelValue: Math.floor(5_000_000_000 * Math.pow(0.92, i) + Math.random() * 100_000_000),
  weeklyStreams: Math.floor(50_000_000 * Math.pow(0.93, i) + Math.random() * 1_000_000),
  chartKings: Math.max(0, Math.floor(15 - i * 0.15 + Math.random() * 3)),
}));

export default function EmpireScreen() {
  const [activeTab, setActiveTab] = useState<EmpireTab>('upgrades');
  const [leaderboardType, setLeaderboardType] = useState<'value' | 'streams' | 'kings'>('value');
  const [showPrestigeModal, setShowPrestigeModal] = useState(false);
  const [showPrestigeCelebration, setShowPrestigeCelebration] = useState(false);

  const cash = useGameStore((s) => s.cash);
  const labelName = useGameStore((s) => s.labelName);
  const labelValue = useGameStore((s) => s.labelValue);
  const prestigeTier = useGameStore((s) => s.prestigeTier);
  const upgrades = useGameStore((s) => s.upgrades);
  const dailyMissions = useGameStore((s) => s.dailyMissions);

  const legendArtists = useGameStore((s) => s.legendArtists);

  const upgradeRoom = useGameStore((s) => s.upgradeRoom);
  const canAffordUpgrade = useGameStore((s) => s.canAffordUpgrade);
  const getUpgradeCostForRoom = useGameStore((s) => s.getUpgradeCostForRoom);
  const completeMission = useGameStore((s) => s.completeMission);
  const prestige = useGameStore((s) => s.prestige);

  const canPrestige = labelValue >= 500_000_000 && upgrades.prestigeOfficeLevel >= 1;

  const handlePrestige = () => {
    prestige();
    setShowPrestigeModal(false);
    setShowPrestigeCelebration(true);
    setTimeout(() => setShowPrestigeCelebration(false), 3000);
  };

  const ROOM_ICONS: Record<string, string> = {
    studioLevel: 'mic',
    anrOfficeLevel: 'search',
    marketingFloorLevel: 'megaphone',
    managementSuiteLevel: 'briefcase',
    distributionDealLevel: 'globe',
    syncLicensingLevel: 'film',
    prestigeOfficeLevel: 'star',
  };

  const tabs: { key: EmpireTab; label: string }[] = [
    { key: 'upgrades', label: 'UPGRADES' },
    { key: 'missions', label: 'MISSIONS' },
    { key: 'events', label: 'EVENTS' },
    { key: 'leaderboard', label: 'LEADERBOARD' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.labelName}>{labelName}</Text>
          <Text style={styles.labelValue}>${formatCurrency(labelValue)}</Text>
        </View>
        {prestigeTier > 0 && (
          <View style={styles.prestigeBadge}>
            <Ionicons name="star" size={14} color="#C9A84C" />
            <Text style={styles.prestigeText}>Prestige {prestigeTier}</Text>
          </View>
        )}
      </View>

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content}>
        {activeTab === 'upgrades' && (
          <>
            {UPGRADE_CONFIGS.map((config) => {
              const currentLevel = upgrades[config.key];
              const isMaxed = currentLevel >= config.maxLevel;
              const cost = isMaxed ? 0 : getUpgradeCost(config.key, currentLevel);
              const affordable = canAffordUpgrade(config.key);
              const isPrestige = config.key === 'prestigeOfficeLevel';

              return (
                <View
                  key={config.key}
                  style={[styles.upgradeCard, isPrestige && styles.prestigeCard]}
                >
                  <View style={styles.upgradeHeader}>
                    <Ionicons
                      name={(ROOM_ICONS[config.key] || 'build') as any}
                      size={22}
                      color={isPrestige ? '#C9A84C' : '#A0A0B0'}
                    />
                    <View style={styles.upgradeInfo}>
                      <Text style={styles.upgradeName}>
                        {config.name} {currentLevel > 0 ? `Lvl ${currentLevel}` : ''}
                      </Text>
                      <Text style={styles.upgradeDesc}>
                        {isMaxed
                          ? 'MAX LEVEL'
                          : config.levelDescriptions[currentLevel] || config.description}
                      </Text>
                    </View>
                  </View>

                  {!isMaxed && (
                    <TouchableOpacity
                      style={[styles.upgradeButton, affordable && styles.affordableButton]}
                      onPress={() => upgradeRoom(config.key)}
                      disabled={!affordable}
                    >
                      <Text style={[styles.upgradeCost, affordable && styles.affordableCost]}>
                        ${formatCurrency(cost)}
                      </Text>
                      <Text style={[styles.upgradeAction, affordable && styles.affordableAction]}>
                        UPGRADE
                      </Text>
                    </TouchableOpacity>
                  )}

                  {isMaxed && (
                    <View style={styles.maxBadge}>
                      <Text style={styles.maxText}>MAX</Text>
                    </View>
                  )}
                </View>
              );
            })}

            {/* Prestige Button */}
            {canPrestige && (
              <TouchableOpacity
                style={styles.prestigeButton}
                onPress={() => setShowPrestigeModal(true)}
              >
                <Ionicons name="star" size={20} color="#0D0D1A" />
                <Text style={styles.prestigeButtonText}>PRESTIGE</Text>
              </TouchableOpacity>
            )}
          </>
        )}

        {activeTab === 'missions' && (
          <>
            {dailyMissions.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="flag-outline" size={40} color="#555570" />
                <Text style={styles.emptyText}>Daily missions will appear here</Text>
                <Text style={styles.emptySubtext}>Play the game to unlock missions</Text>
              </View>
            ) : (
              dailyMissions.map((mission) => (
                <View key={mission.id} style={styles.missionCard}>
                  <Text style={styles.missionDesc}>{mission.description}</Text>
                  <View style={styles.progressBarBg}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: `${Math.min(100, (mission.progress / mission.target) * 100)}%` },
                        mission.completed && styles.progressComplete,
                      ]}
                    />
                  </View>
                  <View style={styles.missionFooter}>
                    <Text style={styles.missionProgress}>
                      {mission.progress}/{mission.target}
                    </Text>
                    {mission.completed ? (
                      <TouchableOpacity
                        style={styles.claimButton}
                        onPress={() => completeMission(mission.id)}
                      >
                        <Text style={styles.claimText}>CLAIM</Text>
                      </TouchableOpacity>
                    ) : (
                      <View style={styles.rewardBadge}>
                        <Text style={styles.rewardText}>
                          {mission.reward} {mission.rewardType === 'hype' ? '⚡' : mission.rewardType === 'diamonds' ? '💎' : '$'}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              ))
            )}
          </>
        )}

        {activeTab === 'events' && (
          <View style={styles.emptyState}>
            <Ionicons name="trophy-outline" size={40} color="#555570" />
            <Text style={styles.emptyText}>No active events</Text>
            <Text style={styles.emptySubtext}>Weekly events coming soon</Text>
          </View>
        )}

        {activeTab === 'leaderboard' && (
          <>
            {/* Leaderboard sub-tabs */}
            <View style={styles.leaderSubTabs}>
              {[
                { key: 'value' as const, label: 'LABEL VALUE' },
                { key: 'streams' as const, label: 'WEEKLY STREAMS' },
                { key: 'kings' as const, label: 'CHART KINGS' },
              ].map((sub) => (
                <TouchableOpacity
                  key={sub.key}
                  style={[styles.leaderSubTab, leaderboardType === sub.key && styles.activeLeaderSub]}
                  onPress={() => setLeaderboardType(sub.key)}
                >
                  <Text style={[styles.leaderSubText, leaderboardType === sub.key && styles.activeLeaderSubText]}>
                    {sub.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Player's own rank */}
            <View style={styles.playerRank}>
              <Text style={styles.playerRankNumber}>
                #{FAKE_PLAYERS.findIndex((p) => p.labelValue < labelValue) + 1 || 100}
              </Text>
              <Text style={styles.playerRankName}>{labelName} (You)</Text>
              <Text style={styles.playerRankValue}>
                ${formatCurrency(
                  leaderboardType === 'value' ? labelValue :
                  leaderboardType === 'streams' ? 0 : 0
                )}
              </Text>
            </View>

            {FAKE_PLAYERS.slice(0, 50).map((player) => (
              <View key={player.rank} style={styles.leaderRow}>
                <Text style={styles.leaderRank}>#{player.rank}</Text>
                <Text style={styles.leaderName}>{player.username}</Text>
                <Text style={styles.leaderValue}>
                  ${formatCurrency(
                    leaderboardType === 'value' ? player.labelValue :
                    leaderboardType === 'streams' ? player.weeklyStreams :
                    player.chartKings
                  )}
                </Text>
              </View>
            ))}
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Prestige Confirm Modal */}
      <Modal visible={showPrestigeModal} transparent animationType="fade" onRequestClose={() => setShowPrestigeModal(false)}>
        <View style={styles.prestigeOverlay}>
          <View style={styles.prestigeModal}>
            <Ionicons name="star" size={40} color="#C9A84C" />
            <Text style={styles.prestigeTitle}>PRESTIGE</Text>
            <Text style={styles.prestigeDesc}>
              Your label is worth ${formatCurrency(labelValue)}. Prestige to earn a permanent 25% income bonus.
            </Text>
            <Text style={styles.prestigeKeep}>
              You keep: {legendArtists.length} Legend artist{legendArtists.length !== 1 ? 's' : ''}
            </Text>
            <Text style={styles.prestigeLose}>You lose: everything else.</Text>
            {legendArtists.length > 0 && (
              <View style={styles.legendList}>
                {legendArtists.map((a) => (
                  <Text key={a.id} style={styles.legendItem}>{a.name}</Text>
                ))}
              </View>
            )}
            <View style={styles.prestigeButtons}>
              <TouchableOpacity style={styles.prestigeConfirm} onPress={handlePrestige}>
                <Text style={styles.prestigeConfirmText}>PRESTIGE NOW</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.prestigeCancel} onPress={() => setShowPrestigeModal(false)}>
                <Text style={styles.prestigeCancelText}>NOT YET</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Prestige Celebration */}
      <Modal visible={showPrestigeCelebration} transparent animationType="fade">
        <View style={styles.celebrationOverlay}>
          <Ionicons name="star" size={80} color="#C9A84C" />
          <Text style={styles.celebrationTitle}>PRESTIGE ACHIEVED</Text>
          <Text style={styles.celebrationTier}>Tier {prestigeTier}</Text>
          <Text style={styles.celebrationBonus}>+25% permanent revenue bonus</Text>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D1A' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingBottom: 8 },
  labelName: { color: '#C9A84C', fontSize: 18, fontWeight: '700' },
  labelValue: { color: '#FFFFFF', fontSize: 24, fontWeight: '700', marginTop: 2 },
  prestigeBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#C9A84C20', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  prestigeText: { color: '#C9A84C', fontSize: 13, fontWeight: '600' },

  tabBar: { flexDirection: 'row', paddingHorizontal: 12, marginBottom: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  activeTab: { borderBottomColor: '#C9A84C' },
  tabText: { color: '#555570', fontSize: 11, fontWeight: '600' },
  activeTabText: { color: '#C9A84C' },

  content: { flex: 1, padding: 12 },

  // Upgrade cards
  upgradeCard: { backgroundColor: '#1A1A2E', borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: 'row', alignItems: 'center' },
  prestigeCard: { borderWidth: 1, borderColor: '#C9A84C' },
  upgradeHeader: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 },
  upgradeInfo: { flex: 1 },
  upgradeName: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  upgradeDesc: { color: '#A0A0B0', fontSize: 11, marginTop: 2 },
  upgradeButton: { backgroundColor: '#2A2A3E', borderRadius: 8, padding: 10, alignItems: 'center', minWidth: 80 },
  affordableButton: { backgroundColor: '#2D5A27' },
  upgradeCost: { color: '#A0A0B0', fontSize: 12, fontWeight: '600' },
  affordableCost: { color: '#C9A84C' },
  upgradeAction: { color: '#555570', fontSize: 10, fontWeight: '700', marginTop: 2 },
  affordableAction: { color: '#FFFFFF' },
  maxBadge: { backgroundColor: '#C9A84C20', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6 },
  maxText: { color: '#C9A84C', fontSize: 11, fontWeight: '700' },

  // Missions
  missionCard: { backgroundColor: '#1A1A2E', borderRadius: 10, padding: 14, marginBottom: 8 },
  missionDesc: { color: '#FFFFFF', fontSize: 13, marginBottom: 8 },
  progressBarBg: { height: 4, backgroundColor: '#2A2A3E', borderRadius: 2, marginBottom: 8 },
  progressBarFill: { height: 4, backgroundColor: '#C9A84C', borderRadius: 2 },
  progressComplete: { backgroundColor: '#4CAF50' },
  missionFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  missionProgress: { color: '#A0A0B0', fontSize: 11 },
  claimButton: { backgroundColor: '#4CAF50', borderRadius: 6, paddingHorizontal: 16, paddingVertical: 6 },
  claimText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  rewardBadge: { backgroundColor: '#2A2A3E', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  rewardText: { color: '#C9A84C', fontSize: 12, fontWeight: '600' },

  // Empty state
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { color: '#555570', fontSize: 15, fontWeight: '600', marginTop: 12 },
  emptySubtext: { color: '#444460', fontSize: 12, marginTop: 4 },

  // Leaderboard
  leaderSubTabs: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  leaderSubTab: { flex: 1, backgroundColor: '#1A1A2E', borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  activeLeaderSub: { backgroundColor: '#C9A84C' },
  leaderSubText: { color: '#555570', fontSize: 10, fontWeight: '600' },
  activeLeaderSubText: { color: '#0D0D1A' },
  playerRank: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#C9A84C15', borderRadius: 8, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#C9A84C' },
  playerRankNumber: { color: '#C9A84C', fontSize: 16, fontWeight: '700', width: 40 },
  playerRankName: { color: '#FFFFFF', fontSize: 13, fontWeight: '600', flex: 1 },
  playerRankValue: { color: '#C9A84C', fontSize: 13, fontWeight: '600' },
  leaderRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A2E', borderRadius: 6, padding: 10, marginBottom: 3 },
  leaderRank: { color: '#A0A0B0', fontSize: 13, fontWeight: '600', width: 40 },
  leaderName: { color: '#FFFFFF', fontSize: 13, flex: 1 },
  leaderValue: { color: '#A0A0B0', fontSize: 12, fontWeight: '600' },

  // Prestige
  prestigeButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#C9A84C', borderRadius: 14, padding: 16, marginTop: 12 },
  prestigeButtonText: { color: '#0D0D1A', fontSize: 16, fontWeight: '700' },
  prestigeOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center', padding: 32 },
  prestigeModal: { backgroundColor: '#1A1A2E', borderRadius: 20, padding: 28, alignItems: 'center', width: '100%', borderWidth: 2, borderColor: '#C9A84C' },
  prestigeTitle: { color: '#C9A84C', fontSize: 28, fontWeight: '700', marginTop: 12, letterSpacing: 2 },
  prestigeDesc: { color: '#A0A0B0', fontSize: 14, textAlign: 'center', marginTop: 12, lineHeight: 20 },
  prestigeKeep: { color: '#4CAF50', fontSize: 14, fontWeight: '600', marginTop: 16 },
  prestigeLose: { color: '#E94560', fontSize: 14, fontWeight: '600', marginTop: 4 },
  legendList: { marginTop: 8, alignItems: 'center' },
  legendItem: { color: '#C9A84C', fontSize: 13, marginVertical: 2 },
  prestigeButtons: { marginTop: 24, width: '100%', gap: 10 },
  prestigeConfirm: { backgroundColor: '#C9A84C', borderRadius: 12, padding: 14, alignItems: 'center' },
  prestigeConfirmText: { color: '#0D0D1A', fontSize: 16, fontWeight: '700' },
  prestigeCancel: { backgroundColor: '#2A2A3E', borderRadius: 12, padding: 14, alignItems: 'center' },
  prestigeCancelText: { color: '#A0A0B0', fontSize: 14, fontWeight: '600' },
  celebrationOverlay: { flex: 1, backgroundColor: 'rgba(13,13,26,0.95)', justifyContent: 'center', alignItems: 'center' },
  celebrationTitle: { color: '#C9A84C', fontSize: 32, fontWeight: '700', marginTop: 20, letterSpacing: 2 },
  celebrationTier: { color: '#FFFFFF', fontSize: 24, fontWeight: '600', marginTop: 8 },
  celebrationBonus: { color: '#4CAF50', fontSize: 16, marginTop: 12 },
});
