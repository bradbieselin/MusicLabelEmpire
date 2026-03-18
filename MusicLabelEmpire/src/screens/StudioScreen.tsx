import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../store/gameStore';
import { Genre, Market, Song, Artist } from '../types/game';
import { GENRES, GENRE_COLORS } from '../constants/genres';
import { MARKETS } from '../constants/markets';
import { formatCurrency, formatTime } from '../utils/formatting';
import { getMaxProductions, getGenreTrendStatus } from '../utils/calculations';

export default function StudioScreen() {
  const [showNewSongModal, setShowNewSongModal] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<Genre | null>(null);
  const [selectedMarket, setSelectedMarket] = useState<Market | null>(null);
  const [, forceUpdate] = useState(0);

  const activeSongs = useGameStore((s) => s.activeSongs);
  const catalog = useGameStore((s) => s.catalog);
  const signedArtists = useGameStore((s) => s.signedArtists);
  const upgrades = useGameStore((s) => s.upgrades);
  const unlockedMarkets = useGameStore((s) => s.unlockedMarkets);
  const hype = useGameStore((s) => s.hype);

  const startProduction = useGameStore((s) => s.startProduction);
  const releaseCompletedSongs = useGameStore((s) => s.releaseCompletedSongs);
  const speedUpProduction = useGameStore((s) => s.speedUpProduction);

  const maxSlots = getMaxProductions(upgrades.studioLevel);
  const availableArtists = signedArtists.filter((a) => !a.assignedToStudio && !a.isOnTour);

  // Tick timer for production progress
  useEffect(() => {
    const interval = setInterval(() => {
      releaseCompletedSongs();
      forceUpdate((n) => n + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleConfirmProduction = () => {
    if (!selectedArtist || !selectedGenre || !selectedMarket) return;
    startProduction(selectedArtist.id, selectedGenre, selectedMarket);
    setShowNewSongModal(false);
    resetNewSongFlow();
  };

  const resetNewSongFlow = () => {
    setStep(1);
    setSelectedArtist(null);
    setSelectedGenre(null);
    setSelectedMarket(null);
  };

  const handleSpeedUp = (songId: string) => {
    const cost = 100;
    if (hype < cost) return;
    useGameStore.setState((s) => ({ hype: s.hype - cost }));
    speedUpProduction(songId, 60 * 60 * 1000); // Skip 1 hour
  };

  const getProgress = (song: Song): number => {
    const elapsed = Date.now() - song.productionStartTime;
    return Math.min(1, elapsed / song.productionDuration);
  };

  const getTimeRemaining = (song: Song): number => {
    const elapsed = Date.now() - song.productionStartTime;
    return Math.max(0, song.productionDuration - elapsed);
  };

  const getPhaseStyle = (phase: string) => {
    switch (phase) {
      case 'hot': return { bg: '#E9456020', color: '#E94560', label: 'HOT' };
      case 'trending': return { bg: '#FF8C0020', color: '#FF8C00', label: 'TRENDING' };
      case 'legacy': return { bg: '#C9A84C20', color: '#C9A84C', label: 'LEGACY' };
      default: return { bg: '#2A2A3E', color: '#A0A0B0', label: 'CATALOG' };
    }
  };

  // Sort catalog by revenue desc
  const sortedCatalog = [...catalog].sort((a, b) => b.revenuePerMinute - a.revenuePerMinute);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>PRODUCTION HUB</Text>
        <Text style={styles.slots}>{activeSongs.length}/{maxSlots} slots</Text>
      </View>

      <ScrollView style={styles.scroll}>
        {/* Active Productions */}
        <Text style={styles.sectionTitle}>IN PRODUCTION</Text>
        {activeSongs.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="mic-outline" size={32} color="#555570" />
            <Text style={styles.emptyText}>Tap + to produce your first song</Text>
          </View>
        ) : (
          activeSongs.map((song) => {
            const artist = signedArtists.find((a) => a.id === song.artistId);
            const progress = getProgress(song);
            const remaining = getTimeRemaining(song);

            return (
              <View key={song.id} style={styles.productionCard}>
                <View style={styles.productionHeader}>
                  <View>
                    <Text style={styles.songTitle}>{song.title}</Text>
                    <Text style={styles.artistLabel}>{artist?.name || 'Unknown'}</Text>
                  </View>
                  <View style={styles.tagRow}>
                    <View style={[styles.tag, { backgroundColor: GENRE_COLORS[song.genre] + '30' }]}>
                      <Text style={[styles.tagText, { color: GENRE_COLORS[song.genre] }]}>{song.genre}</Text>
                    </View>
                    <View style={styles.marketTag}>
                      <Text style={styles.tagText}>{song.market}</Text>
                    </View>
                  </View>
                </View>

                {/* Progress */}
                <View style={styles.progressContainer}>
                  <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
                  </View>
                  <Text style={styles.progressText}>
                    {Math.round(progress * 100)}% - {formatTime(remaining)}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[styles.speedUpButton, hype < 100 && styles.disabledButton]}
                  onPress={() => handleSpeedUp(song.id)}
                  disabled={hype < 100}
                >
                  <Ionicons name="flash" size={14} color="#C9A84C" />
                  <Text style={styles.speedUpText}>SPEED UP (100 Hype)</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}

        {/* Divider */}
        <View style={styles.divider} />

        {/* Song Catalog */}
        <Text style={styles.sectionTitle}>SONG CATALOG ({catalog.length})</Text>
        {sortedCatalog.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Released songs will appear here</Text>
          </View>
        ) : (
          sortedCatalog.map((song) => {
            const artist = signedArtists.find((a) => a.id === song.artistId);
            const phase = getPhaseStyle(song.phase);
            const chartEntries = Object.entries(song.chartPositions);

            return (
              <View key={song.id} style={styles.catalogCard}>
                <View style={styles.catalogHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.songTitle}>{song.title}</Text>
                    <Text style={styles.artistLabel}>{artist?.name || 'Unknown'}</Text>
                  </View>
                  <View style={[styles.phaseBadge, { backgroundColor: phase.bg }]}>
                    <Text style={[styles.phaseText, { color: phase.color }]}>{phase.label}</Text>
                  </View>
                </View>

                <View style={styles.catalogStats}>
                  <Text style={styles.revenueText}>${formatCurrency(song.revenuePerMinute)}/min</Text>
                  <View style={styles.chartFlags}>
                    {chartEntries.map(([market, pos]) => (
                      <View key={market} style={styles.chartFlag}>
                        <Text style={styles.chartMarket}>{market}</Text>
                        <Text style={[styles.chartPos, (pos as number) <= 10 && styles.chartPosHigh]}>
                          #{pos as number}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            );
          })
        )}

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* FAB */}
      {activeSongs.length < maxSlots && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => { resetNewSongFlow(); setShowNewSongModal(true); }}
        >
          <Ionicons name="add" size={28} color="#0D0D1A" />
        </TouchableOpacity>
      )}

      {/* New Song Modal */}
      <Modal visible={showNewSongModal} transparent animationType="slide" onRequestClose={() => setShowNewSongModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.newSongModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {step === 1 ? 'Pick Artist' : step === 2 ? 'Pick Genre' : step === 3 ? 'Pick Market' : 'Confirm'}
              </Text>
              <TouchableOpacity onPress={() => setShowNewSongModal(false)}>
                <Ionicons name="close" size={24} color="#A0A0B0" />
              </TouchableOpacity>
            </View>

            {/* Step indicators */}
            <View style={styles.stepRow}>
              {[1, 2, 3, 4].map((s) => (
                <View key={s} style={[styles.stepDot, step >= s && styles.stepDotActive]} />
              ))}
            </View>

            {step === 1 && (
              <ScrollView style={styles.stepContent}>
                {availableArtists.length === 0 ? (
                  <Text style={styles.emptyText}>No available artists. Sign or free up an artist first.</Text>
                ) : (
                  availableArtists.map((artist) => (
                    <TouchableOpacity
                      key={artist.id}
                      style={[styles.selectCard, selectedArtist?.id === artist.id && styles.selectedCard]}
                      onPress={() => { setSelectedArtist(artist); setStep(2); }}
                    >
                      <Text style={styles.selectName}>{artist.name}</Text>
                      <Text style={styles.selectDetail}>Talent {artist.talent} - {artist.primaryGenre}</Text>
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>
            )}

            {step === 2 && (
              <View style={styles.genreGrid}>
                {GENRES.map((genre) => {
                  const trend = getGenreTrendStatus(genre);
                  return (
                    <TouchableOpacity
                      key={genre}
                      style={[
                        styles.genrePill,
                        { backgroundColor: GENRE_COLORS[genre] + '20', borderColor: GENRE_COLORS[genre] },
                        selectedGenre === genre && { backgroundColor: GENRE_COLORS[genre] + '60' },
                      ]}
                      onPress={() => { setSelectedGenre(genre); setStep(3); }}
                    >
                      <Text style={[styles.genreText, { color: GENRE_COLORS[genre] }]}>{genre}</Text>
                      {trend === 'trending' && <Text style={styles.trendBadge}>HOT</Text>}
                      {trend === 'fading' && <Text style={styles.fadingBadge}>COOL</Text>}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {step === 3 && (
              <View style={styles.marketList}>
                {MARKETS.map((m) => {
                  const unlocked = unlockedMarkets.includes(m.name);
                  return (
                    <TouchableOpacity
                      key={m.name}
                      style={[styles.selectCard, !unlocked && styles.lockedCard, selectedMarket === m.name && styles.selectedCard]}
                      onPress={() => { if (unlocked) { setSelectedMarket(m.name); setStep(4); } }}
                      disabled={!unlocked}
                    >
                      <View style={styles.marketRow}>
                        <Text style={styles.marketFlag}>{m.flag}</Text>
                        <View>
                          <Text style={[styles.selectName, !unlocked && styles.lockedText]}>{m.name}</Text>
                          <Text style={styles.selectDetail}>
                            Revenue: {m.revenueRate}x | Competition: {m.competition}
                          </Text>
                        </View>
                        {!unlocked && <Ionicons name="lock-closed" size={16} color="#555570" style={{ marginLeft: 'auto' }} />}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {step === 4 && selectedArtist && selectedGenre && selectedMarket && (
              <View style={styles.confirmSection}>
                <View style={styles.confirmCard}>
                  <Text style={styles.confirmLabel}>Artist</Text>
                  <Text style={styles.confirmValue}>{selectedArtist.name}</Text>
                  <Text style={styles.confirmLabel}>Genre</Text>
                  <Text style={styles.confirmValue}>{selectedGenre}</Text>
                  <Text style={styles.confirmLabel}>Market</Text>
                  <Text style={styles.confirmValue}>{selectedMarket}</Text>
                  <Text style={styles.confirmLabel}>Est. Production Time</Text>
                  <Text style={styles.confirmValue}>
                    {formatTime(
                      Math.floor(2 * 60 * 60 * 1000 * Math.pow(0.88, upgrades.studioLevel - 1))
                    )}
                  </Text>
                </View>

                <View style={styles.confirmButtons}>
                  <TouchableOpacity style={styles.backButton} onPress={() => setStep(1)}>
                    <Text style={styles.backButtonText}>BACK</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmProduction}>
                    <Ionicons name="musical-notes" size={18} color="#0D0D1A" />
                    <Text style={styles.confirmButtonText}>PRODUCE</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D1A' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  title: { color: '#C9A84C', fontSize: 20, fontWeight: '700', letterSpacing: 1 },
  slots: { color: '#A0A0B0', fontSize: 13 },
  scroll: { flex: 1, padding: 16 },
  sectionTitle: { color: '#A0A0B0', fontSize: 12, letterSpacing: 2, marginBottom: 10 },
  emptyCard: { backgroundColor: '#1A1A2E', borderRadius: 12, padding: 32, alignItems: 'center', marginBottom: 16 },
  emptyText: { color: '#555570', fontSize: 13, marginTop: 8, textAlign: 'center' },

  // Production cards
  productionCard: { backgroundColor: '#1A1A2E', borderRadius: 12, padding: 14, marginBottom: 10 },
  productionHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  songTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  artistLabel: { color: '#A0A0B0', fontSize: 12, marginTop: 2 },
  tagRow: { flexDirection: 'row', gap: 6 },
  tag: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  tagText: { fontSize: 10, fontWeight: '600', color: '#A0A0B0' },
  marketTag: { backgroundColor: '#2A2A3E', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  progressContainer: { marginBottom: 10 },
  progressBarBg: { height: 6, backgroundColor: '#2A2A3E', borderRadius: 3 },
  progressBarFill: { height: 6, backgroundColor: '#C9A84C', borderRadius: 3 },
  progressText: { color: '#A0A0B0', fontSize: 11, marginTop: 4 },
  speedUpButton: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, backgroundColor: '#2A2A3E' },
  speedUpText: { color: '#C9A84C', fontSize: 11, fontWeight: '600' },
  disabledButton: { opacity: 0.4 },

  divider: { height: 1, backgroundColor: '#2A2A3E', marginVertical: 16 },

  // Catalog cards
  catalogCard: { backgroundColor: '#1A1A2E', borderRadius: 10, padding: 12, marginBottom: 8 },
  catalogHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  phaseBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  phaseText: { fontSize: 10, fontWeight: '700' },
  catalogStats: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  revenueText: { color: '#4CAF50', fontSize: 14, fontWeight: '600' },
  chartFlags: { flexDirection: 'row', gap: 8 },
  chartFlag: { alignItems: 'center' },
  chartMarket: { color: '#555570', fontSize: 9 },
  chartPos: { color: '#A0A0B0', fontSize: 12, fontWeight: '600' },
  chartPosHigh: { color: '#C9A84C' },

  // FAB
  fab: { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#C9A84C', alignItems: 'center', justifyContent: 'center', elevation: 4 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  newSongModal: { backgroundColor: '#1A1A2E', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  modalTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  stepRow: { flexDirection: 'row', gap: 6, marginBottom: 16 },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2A2A3E' },
  stepDotActive: { backgroundColor: '#C9A84C' },
  stepContent: { maxHeight: 300 },

  selectCard: { backgroundColor: '#0D0D1A', borderRadius: 10, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#2A2A3E' },
  selectedCard: { borderColor: '#C9A84C' },
  lockedCard: { opacity: 0.4 },
  lockedText: { color: '#555570' },
  selectName: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  selectDetail: { color: '#A0A0B0', fontSize: 12, marginTop: 2 },

  genreGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingVertical: 8 },
  genrePill: { borderWidth: 1, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 18, alignItems: 'center' },
  genreText: { fontSize: 14, fontWeight: '600' },
  trendBadge: { color: '#4CAF50', fontSize: 9, fontWeight: '700', marginTop: 2 },
  fadingBadge: { color: '#E94560', fontSize: 9, fontWeight: '700', marginTop: 2 },

  marketList: { paddingVertical: 8 },
  marketRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  marketFlag: { fontSize: 24 },

  confirmSection: { paddingVertical: 8 },
  confirmCard: { backgroundColor: '#0D0D1A', borderRadius: 12, padding: 16, marginBottom: 16 },
  confirmLabel: { color: '#A0A0B0', fontSize: 11, letterSpacing: 1, marginTop: 8 },
  confirmValue: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  confirmButtons: { flexDirection: 'row', gap: 12 },
  backButton: { flex: 1, backgroundColor: '#2A2A3E', borderRadius: 10, padding: 14, alignItems: 'center' },
  backButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  confirmButton: { flex: 2, flexDirection: 'row', gap: 8, backgroundColor: '#C9A84C', borderRadius: 10, padding: 14, alignItems: 'center', justifyContent: 'center' },
  confirmButtonText: { color: '#0D0D1A', fontSize: 14, fontWeight: '700' },
});
