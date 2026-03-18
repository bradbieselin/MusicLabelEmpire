import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal,
  FlatList, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../store/gameStore';
import { Artist, Genre } from '../types/game';
import { GENRE_COLORS } from '../constants/genres';
import { formatNumber } from '../utils/formatting';
import { isOpenCallAvailable } from '../utils/calculations';
import {
  generateOpenCallArtist, generateScoutArtist, generateSuperstarArtist,
} from '../constants/artists';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

export default function RosterScreen() {
  const [showSigningModal, setShowSigningModal] = useState(false);
  const [signingTab, setSigningTab] = useState<'open' | 'scout' | 'superstar'>('open');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [revealedArtist, setRevealedArtist] = useState<Artist | null>(null);

  const signedArtists = useGameStore((s) => s.signedArtists);
  const hype = useGameStore((s) => s.hype);
  const diamonds = useGameStore((s) => s.diamonds);
  const lastOpenCallTime = useGameStore((s) => s.lastOpenCallTime);
  const upgrades = useGameStore((s) => s.upgrades);

  const signArtist = useGameStore((s) => s.signArtist);
  const upgradeArtist = useGameStore((s) => s.upgradeArtist);
  const sendArtistOnTour = useGameStore((s) => s.sendArtistOnTour);
  const startProduction = useGameStore((s) => s.startProduction);

  const openCallAvailable = isOpenCallAvailable(lastOpenCallTime);

  const handleOpenCall = () => {
    if (!openCallAvailable) return;
    const artist = generateOpenCallArtist();
    setRevealedArtist(artist);
  };

  const handleScout = () => {
    const cost = 500;
    if (hype < cost) return;
    useGameStore.setState((s) => ({ hype: s.hype - cost }));
    const artist = generateScoutArtist(upgrades.anrOfficeLevel);
    setRevealedArtist(artist);
  };

  const handleSuperstarDraft = () => {
    const cost = 100;
    if (diamonds < cost) return;
    useGameStore.setState((s) => ({ diamonds: s.diamonds - cost }));
    const artist = generateSuperstarArtist();
    setRevealedArtist(artist);
  };

  const handleSignRevealed = () => {
    if (revealedArtist) {
      signArtist(revealedArtist);
      setRevealedArtist(null);
      setShowSigningModal(false);
    }
  };

  const getStatusBadge = (artist: Artist) => {
    if (artist.assignedToStudio) return { text: 'In Studio', color: '#E94560' };
    if (artist.isOnTour) return { text: 'On Tour', color: '#C9A84C' };
    return { text: 'Available', color: '#4CAF50' };
  };

  const getCooldownText = () => {
    const elapsed = Date.now() - lastOpenCallTime;
    const remaining = 4 * 60 * 60 * 1000 - elapsed;
    if (remaining <= 0) return null;
    const hours = Math.floor(remaining / (60 * 60 * 1000));
    const mins = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));
    return `${hours}h ${mins}m`;
  };

  const renderArtistCard = (artist: Artist) => {
    const status = getStatusBadge(artist);
    const initials = artist.name.split(' ').map((n) => n[0]).join('').slice(0, 2);

    return (
      <TouchableOpacity
        key={artist.id}
        style={[styles.artistCard, artist.isLegend && styles.legendCard]}
        onPress={() => {
          setSelectedArtist(artist);
          setShowDetailModal(true);
        }}
      >
        {/* Level badge */}
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>Lvl {artist.level}</Text>
        </View>

        {/* Avatar */}
        <View style={[styles.avatar, { backgroundColor: GENRE_COLORS[artist.primaryGenre] + '40' }]}>
          <Text style={[styles.avatarText, { color: GENRE_COLORS[artist.primaryGenre] }]}>
            {initials}
          </Text>
        </View>

        <Text style={styles.artistName} numberOfLines={1}>{artist.name}</Text>

        {/* Genre pill */}
        <View style={[styles.genrePill, { backgroundColor: GENRE_COLORS[artist.primaryGenre] + '30' }]}>
          <Text style={[styles.genreText, { color: GENRE_COLORS[artist.primaryGenre] }]}>
            {artist.primaryGenre}
          </Text>
        </View>

        {/* Stat bars */}
        <View style={styles.statBars}>
          <StatBar label="TAL" value={artist.talent} max={100} color="#C9A84C" />
          <StatBar label="SP" value={artist.starPower} max={100} color="#E94560" />
          <StatBar label="STA" value={artist.stamina} max={100} color="#4CAF50" />
        </View>

        <Text style={styles.fanBase}>{formatNumber(artist.fanBase)} fans</Text>

        {/* Status badge */}
        <View style={[styles.statusBadge, { backgroundColor: status.color + '20' }]}>
          <Text style={[styles.statusText, { color: status.color }]}>{status.text}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>YOUR ROSTER</Text>
        <Text style={styles.count}>{signedArtists.length} artists</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.grid}>
        {signedArtists.map(renderArtistCard)}
        {signedArtists.length === 0 && (
          <Text style={styles.emptyText}>No artists yet. Tap below to sign your first!</Text>
        )}
      </ScrollView>

      <TouchableOpacity style={styles.signButton} onPress={() => setShowSigningModal(true)}>
        <Ionicons name="person-add" size={20} color="#0D0D1A" />
        <Text style={styles.signButtonText}>SIGN NEW ARTIST</Text>
      </TouchableOpacity>

      {/* Signing Modal */}
      <Modal visible={showSigningModal} transparent animationType="slide" onRequestClose={() => setShowSigningModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.signingModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>SIGN AN ARTIST</Text>
              <TouchableOpacity onPress={() => { setShowSigningModal(false); setRevealedArtist(null); }}>
                <Ionicons name="close" size={24} color="#A0A0B0" />
              </TouchableOpacity>
            </View>

            {/* Tabs */}
            <View style={styles.tabRow}>
              {(['open', 'scout', 'superstar'] as const).map((tab) => (
                <TouchableOpacity
                  key={tab}
                  style={[styles.tab, signingTab === tab && styles.activeTab]}
                  onPress={() => { setSigningTab(tab); setRevealedArtist(null); }}
                >
                  <Text style={[styles.tabText, signingTab === tab && styles.activeTabText]}>
                    {tab === 'open' ? 'OPEN CALL' : tab === 'scout' ? 'SCOUT' : 'SUPERSTAR'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {revealedArtist ? (
              <View style={styles.revealSection}>
                <Text style={styles.revealTitle}>Artist Found!</Text>
                <View style={styles.revealCard}>
                  <Text style={styles.revealName}>{revealedArtist.name}</Text>
                  <Text style={styles.revealGenre}>{revealedArtist.primaryGenre}</Text>
                  <Text style={styles.revealStat}>Talent: {revealedArtist.talent}</Text>
                  <Text style={styles.revealStat}>Star Power: {revealedArtist.starPower}</Text>
                  <Text style={styles.revealStat}>Fans: {formatNumber(revealedArtist.fanBase)}</Text>
                </View>
                <TouchableOpacity style={styles.signConfirmButton} onPress={handleSignRevealed}>
                  <Text style={styles.signConfirmText}>SIGN TO LABEL</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.tabContent}>
                {signingTab === 'open' && (
                  <>
                    <Text style={styles.tabDesc}>Free scouting. Returns a common artist.</Text>
                    {openCallAvailable ? (
                      <TouchableOpacity style={styles.actionButton} onPress={handleOpenCall}>
                        <Text style={styles.actionButtonText}>SCOUT NOW</Text>
                      </TouchableOpacity>
                    ) : (
                      <Text style={styles.cooldownText}>Available in {getCooldownText()}</Text>
                    )}
                  </>
                )}
                {signingTab === 'scout' && (
                  <>
                    <Text style={styles.tabDesc}>Costs 500 Hype. Higher talent floor.</Text>
                    <TouchableOpacity
                      style={[styles.actionButton, hype < 500 && styles.disabledButton]}
                      onPress={handleScout}
                      disabled={hype < 500}
                    >
                      <Ionicons name="flash" size={16} color="#0D0D1A" />
                      <Text style={styles.actionButtonText}>500 HYPE</Text>
                    </TouchableOpacity>
                  </>
                )}
                {signingTab === 'superstar' && (
                  <>
                    <Text style={styles.tabDesc}>Costs 100 Diamonds. Guaranteed elite talent.</Text>
                    <TouchableOpacity
                      style={[styles.actionButton, diamonds < 100 && styles.disabledButton]}
                      onPress={handleSuperstarDraft}
                      disabled={diamonds < 100}
                    >
                      <Ionicons name="diamond" size={16} color="#0D0D1A" />
                      <Text style={styles.actionButtonText}>100 DIAMONDS</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Artist Detail Modal */}
      <Modal visible={showDetailModal} transparent animationType="slide" onRequestClose={() => setShowDetailModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.detailModal}>
            {selectedArtist && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{selectedArtist.name}</Text>
                  <TouchableOpacity onPress={() => setShowDetailModal(false)}>
                    <Ionicons name="close" size={24} color="#A0A0B0" />
                  </TouchableOpacity>
                </View>

                {selectedArtist.isLegend && (
                  <View style={styles.legendBanner}>
                    <Ionicons name="star" size={16} color="#C9A84C" />
                    <Text style={styles.legendText}>LEGEND</Text>
                  </View>
                )}

                <View style={styles.detailStats}>
                  <DetailStat label="Talent" value={selectedArtist.talent} />
                  <DetailStat label="Star Power" value={selectedArtist.starPower} />
                  <DetailStat label="Stamina" value={selectedArtist.stamina} />
                  <DetailStat label="Fan Base" value={selectedArtist.fanBase} isNumber />
                  <DetailStat label="Level" value={selectedArtist.level} />
                  <DetailStat label="Genre" value={0} text={selectedArtist.primaryGenre} />
                </View>

                <View style={styles.detailActions}>
                  <TouchableOpacity
                    style={[styles.detailButton, (selectedArtist.assignedToStudio || selectedArtist.isOnTour) && styles.disabledButton]}
                    onPress={() => {
                      // Will navigate to studio with artist pre-selected
                      setShowDetailModal(false);
                    }}
                    disabled={selectedArtist.assignedToStudio || selectedArtist.isOnTour}
                  >
                    <Ionicons name="mic" size={18} color="#0D0D1A" />
                    <Text style={styles.detailButtonText}>ASSIGN TO STUDIO</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.detailButton, styles.tourButton, (selectedArtist.isOnTour || selectedArtist.assignedToStudio) && styles.disabledButton]}
                    onPress={() => {
                      sendArtistOnTour(selectedArtist.id);
                      setShowDetailModal(false);
                    }}
                    disabled={selectedArtist.isOnTour || selectedArtist.assignedToStudio}
                  >
                    <Ionicons name="airplane" size={18} color="#0D0D1A" />
                    <Text style={styles.detailButtonText}>SEND ON TOUR</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.detailButton, styles.upgradeButton]}
                    onPress={() => {
                      upgradeArtist(selectedArtist.id);
                      // Refresh selected artist
                      const updated = useGameStore.getState().signedArtists.find((a) => a.id === selectedArtist.id);
                      if (updated) setSelectedArtist(updated);
                    }}
                  >
                    <Ionicons name="arrow-up-circle" size={18} color="#0D0D1A" />
                    <Text style={styles.detailButtonText}>
                      UPGRADE ({selectedArtist.level * 50} Hype)
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function StatBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <View style={statStyles.row}>
      <Text style={statStyles.label}>{label}</Text>
      <View style={statStyles.barBg}>
        <View style={[statStyles.barFill, { width: `${(value / max) * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

function DetailStat({ label, value, isNumber, text }: { label: string; value: number; isNumber?: boolean; text?: string }) {
  return (
    <View style={detailStatStyles.row}>
      <Text style={detailStatStyles.label}>{label}</Text>
      <Text style={detailStatStyles.value}>
        {text || (isNumber ? formatNumber(value) : value)}
      </Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 3 },
  label: { color: '#A0A0B0', fontSize: 9, width: 26 },
  barBg: { flex: 1, height: 3, backgroundColor: '#2A2A3E', borderRadius: 2 },
  barFill: { height: 3, borderRadius: 2 },
});

const detailStatStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#2A2A3E' },
  label: { color: '#A0A0B0', fontSize: 14 },
  value: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D1A' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingBottom: 8 },
  title: { color: '#C9A84C', fontSize: 20, fontWeight: '700', letterSpacing: 1 },
  count: { color: '#A0A0B0', fontSize: 13 },
  scroll: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 16, gap: 12, paddingBottom: 100 },
  emptyText: { color: '#555570', fontSize: 14, textAlign: 'center', width: '100%', marginTop: 40 },
  artistCard: {
    width: CARD_WIDTH, backgroundColor: '#1A1A2E', borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#2A2A3E',
  },
  legendCard: { borderColor: '#C9A84C', borderWidth: 2 },
  levelBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: '#2A2A3E', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  levelText: { color: '#A0A0B0', fontSize: 10, fontWeight: '600' },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  avatarText: { fontSize: 18, fontWeight: '700' },
  artistName: { color: '#FFFFFF', fontSize: 14, fontWeight: '600', marginBottom: 4 },
  genrePill: { alignSelf: 'flex-start', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, marginBottom: 8 },
  genreText: { fontSize: 10, fontWeight: '600' },
  statBars: { marginBottom: 6 },
  fanBase: { color: '#A0A0B0', fontSize: 11, marginBottom: 6 },
  statusBadge: { borderRadius: 6, paddingVertical: 3, alignItems: 'center' },
  statusText: { fontSize: 10, fontWeight: '600' },
  signButton: {
    position: 'absolute', bottom: 20, left: 16, right: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#C9A84C', borderRadius: 14, padding: 16,
  },
  signButtonText: { color: '#0D0D1A', fontSize: 16, fontWeight: '700' },

  // Signing Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  signingModal: { backgroundColor: '#1A1A2E', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, minHeight: 400 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: '#2A2A3E', alignItems: 'center' },
  activeTab: { backgroundColor: '#C9A84C' },
  tabText: { color: '#A0A0B0', fontSize: 11, fontWeight: '600' },
  activeTabText: { color: '#0D0D1A' },
  tabContent: { alignItems: 'center', paddingVertical: 20 },
  tabDesc: { color: '#A0A0B0', fontSize: 14, marginBottom: 20, textAlign: 'center' },
  actionButton: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#C9A84C', borderRadius: 10, paddingVertical: 14, paddingHorizontal: 32,
  },
  disabledButton: { opacity: 0.4 },
  actionButtonText: { color: '#0D0D1A', fontSize: 14, fontWeight: '700' },
  cooldownText: { color: '#E94560', fontSize: 16, fontWeight: '600' },
  revealSection: { alignItems: 'center', paddingVertical: 16 },
  revealTitle: { color: '#C9A84C', fontSize: 18, fontWeight: '700', marginBottom: 12 },
  revealCard: { backgroundColor: '#0D0D1A', borderRadius: 12, padding: 20, width: '100%', alignItems: 'center', marginBottom: 16 },
  revealName: { color: '#FFFFFF', fontSize: 20, fontWeight: '700', marginBottom: 4 },
  revealGenre: { color: '#C9A84C', fontSize: 14, marginBottom: 12 },
  revealStat: { color: '#A0A0B0', fontSize: 13, marginBottom: 4 },
  signConfirmButton: { backgroundColor: '#2D5A27', borderRadius: 10, paddingVertical: 14, paddingHorizontal: 40 },
  signConfirmText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },

  // Detail Modal
  detailModal: { backgroundColor: '#1A1A2E', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, minHeight: 500 },
  legendBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#C9A84C20', borderRadius: 8, padding: 8, marginBottom: 12 },
  legendText: { color: '#C9A84C', fontSize: 14, fontWeight: '700' },
  detailStats: { marginBottom: 20 },
  detailActions: { gap: 10 },
  detailButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#C9A84C', borderRadius: 10, padding: 14,
  },
  tourButton: { backgroundColor: '#4CAF50' },
  upgradeButton: { backgroundColor: '#58C4DD' },
  detailButtonText: { color: '#0D0D1A', fontSize: 14, fontWeight: '700' },
});
