import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../store/gameStore';
import { Genre, Market, Song } from '../types/game';
import { GENRES, GENRE_COLORS } from '../constants/genres';
import { MARKETS } from '../constants/markets';
import { getGenreTrendScore, getGenreTrendStatus } from '../utils/calculations';

// Competitor label names
const COMPETITOR_LABELS = [
  'Apex Records', 'Starline Music', 'Vibe Nation', 'Eclipse Sound',
  'Dynasty Audio', 'Prism Records', 'Horizon Music Group', 'Titan Sound',
  'Pulse Records', 'Atlas Music', 'Nova Entertainment', 'Peak Studios',
];

const COMPETITOR_ARTISTS = [
  'Zane Mitchell', 'Cleo Hart', 'River Stone', 'Ava Sinclair',
  'Kai Brooks', 'Luna Martinez', 'Jett Williams', 'Nadia Rose',
  'Tyler Cross', 'Simone Davis', 'Blake Carter', 'Raven Fox',
  'Max Sterling', 'Ivy Chen', 'Dante Reyes', 'Stella Park',
  'Oscar James', 'Mila Knight', 'Andre Cole', 'Faith Morgan',
];

const COMPETITOR_SONGS = [
  'Midnight Hour', 'Forever Young', 'Break Free', 'Runaway',
  'Waves', 'Electric Love', 'Wildfire', 'Stay Gold',
  'Afterglow', 'Legends Never Die', 'Higher Ground', 'Neon Lights',
  'Under Pressure', 'Heartbeat', 'On Fire', 'Dream State',
  'No Limits', 'Phoenix', 'Gravity', 'Skyfall',
];

interface ChartEntry {
  position: number;
  songTitle: string;
  artistName: string;
  labelName: string;
  genre: Genre;
  isPlayer: boolean;
  songId?: string;
  change: number; // positive = moved up, negative = moved down, 0 = no change
}

function generateCompetitorEntries(market: Market, genre: Genre | 'ALL', playerSongs: ChartEntry[]): ChartEntry[] {
  // Seeded randomness based on market + current date (stable within session)
  const dateSeed = Math.floor(Date.now() / (24 * 60 * 60 * 1000));
  const marketIdx = MARKETS.findIndex((m) => m.name === market);

  const entries: ChartEntry[] = [];
  const playerPositions = new Set(playerSongs.map((s) => s.position));

  for (let pos = 1; pos <= 20; pos++) {
    if (playerPositions.has(pos)) continue;

    const seed = (dateSeed * 31 + marketIdx * 17 + pos * 13) % 1000;
    const artistIdx = seed % COMPETITOR_ARTISTS.length;
    const songIdx = (seed * 7) % COMPETITOR_SONGS.length;
    const labelIdx = (seed * 3) % COMPETITOR_LABELS.length;
    const genreIdx = seed % GENRES.length;
    const change = ((seed % 5) - 2); // -2 to +2

    const entry: ChartEntry = {
      position: pos,
      songTitle: COMPETITOR_SONGS[songIdx],
      artistName: COMPETITOR_ARTISTS[artistIdx],
      labelName: COMPETITOR_LABELS[labelIdx],
      genre: GENRES[genreIdx],
      isPlayer: false,
      change,
    };

    if (genre === 'ALL' || entry.genre === genre) {
      entries.push(entry);
    }
  }

  return entries;
}

export default function ChartsScreen() {
  const [selectedMarket, setSelectedMarket] = useState<Market>('US');
  const [selectedGenre, setSelectedGenre] = useState<Genre | 'ALL'>('ALL');
  const [showTrendPanel, setShowTrendPanel] = useState(false);

  const catalog = useGameStore((s) => s.catalog);
  const signedArtists = useGameStore((s) => s.signedArtists);
  const unlockedMarkets = useGameStore((s) => s.unlockedMarkets);
  const labelName = useGameStore((s) => s.labelName);
  const hype = useGameStore((s) => s.hype);

  // Build player chart entries
  const playerEntries = useMemo(() => {
    return catalog
      .filter((song) => {
        const pos = song.chartPositions[selectedMarket];
        if (pos === undefined || pos > 20) return false;
        if (selectedGenre !== 'ALL' && song.genre !== selectedGenre) return false;
        return true;
      })
      .map((song): ChartEntry => {
        const artist = signedArtists.find((a) => a.id === song.artistId);
        return {
          position: song.chartPositions[selectedMarket]!,
          songTitle: song.title,
          artistName: artist?.name || 'Unknown',
          labelName: labelName,
          genre: song.genre,
          isPlayer: true,
          songId: song.id,
          change: 0,
        };
      });
  }, [catalog, selectedMarket, selectedGenre, signedArtists, labelName]);

  // Build full chart (player + competitors)
  const chartEntries = useMemo(() => {
    const competitors = generateCompetitorEntries(selectedMarket, selectedGenre, playerEntries);
    const all = [...playerEntries, ...competitors];
    all.sort((a, b) => a.position - b.position);
    return all.slice(0, 20);
  }, [playerEntries, selectedMarket, selectedGenre]);

  const handleChartRocket = (songId: string) => {
    const cost = 200;
    if (hype < cost) return;
    useGameStore.setState((s) => ({ hype: s.hype - cost }));
    // Move song up 5 positions
    useGameStore.setState((s) => ({
      catalog: s.catalog.map((song) => {
        if (song.id !== songId) return song;
        const currentPos = song.chartPositions[selectedMarket];
        if (currentPos === undefined) return song;
        return {
          ...song,
          chartPositions: {
            ...song.chartPositions,
            [selectedMarket]: Math.max(1, currentPos - 5),
          },
        };
      }),
    }));
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Market Selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.marketRow}>
        {MARKETS.map((m) => {
          const unlocked = unlockedMarkets.includes(m.name);
          return (
            <TouchableOpacity
              key={m.name}
              style={[
                styles.marketPill,
                selectedMarket === m.name && styles.activePill,
                !unlocked && styles.lockedPill,
              ]}
              onPress={() => unlocked && setSelectedMarket(m.name)}
              disabled={!unlocked}
            >
              <Text style={[
                styles.marketPillText,
                selectedMarket === m.name && styles.activePillText,
                !unlocked && styles.lockedPillText,
              ]}>
                {m.flag} {m.name}
              </Text>
              {!unlocked && <Ionicons name="lock-closed" size={10} color="#555570" />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Genre Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.genreRow}>
        <TouchableOpacity
          style={[styles.genreFilterPill, selectedGenre === 'ALL' && styles.activeGenrePill]}
          onPress={() => setSelectedGenre('ALL')}
        >
          <Text style={[styles.genreFilterText, selectedGenre === 'ALL' && styles.activeGenreText]}>ALL</Text>
        </TouchableOpacity>
        {GENRES.map((g) => (
          <TouchableOpacity
            key={g}
            style={[styles.genreFilterPill, selectedGenre === g && styles.activeGenrePill]}
            onPress={() => setSelectedGenre(g)}
          >
            <Text style={[styles.genreFilterText, selectedGenre === g && styles.activeGenreText]}>{g}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Chart List */}
      <FlatList
        data={chartEntries}
        keyExtractor={(item) => `${item.position}-${item.songTitle}`}
        contentContainerStyle={styles.chartList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.chartRow, item.isPlayer && styles.playerRow]}
            onPress={() => item.isPlayer && item.songId && handleChartRocket(item.songId)}
            disabled={!item.isPlayer}
          >
            <Text style={styles.chartPosition}>#{item.position}</Text>

            <View style={styles.chartInfo}>
              <Text style={styles.chartSong} numberOfLines={1}>{item.songTitle}</Text>
              <Text style={styles.chartArtist} numberOfLines={1}>
                {item.artistName} - {item.labelName}
              </Text>
            </View>

            <View style={[styles.chartGenreBadge, { backgroundColor: GENRE_COLORS[item.genre] + '20' }]}>
              <Text style={[styles.chartGenreText, { color: GENRE_COLORS[item.genre] }]}>{item.genre}</Text>
            </View>

            {item.change !== 0 && (
              <View style={styles.changeIndicator}>
                <Ionicons
                  name={item.change > 0 ? 'arrow-up' : 'arrow-down'}
                  size={12}
                  color={item.change > 0 ? '#4CAF50' : '#E94560'}
                />
              </View>
            )}

            {item.isPlayer && (
              <View style={styles.rocketHint}>
                <Ionicons name="rocket" size={14} color="#C9A84C" />
              </View>
            )}
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyChart}>
            <Text style={styles.emptyText}>No chart data for this market yet</Text>
          </View>
        }
      />

      {/* Genre Trend Panel Toggle */}
      <TouchableOpacity
        style={styles.trendToggle}
        onPress={() => setShowTrendPanel(!showTrendPanel)}
      >
        <Ionicons name="trending-up" size={16} color="#C9A84C" />
        <Text style={styles.trendToggleText}>GENRE TRENDS</Text>
        <Ionicons name={showTrendPanel ? 'chevron-down' : 'chevron-up'} size={16} color="#A0A0B0" />
      </TouchableOpacity>

      {showTrendPanel && (
        <View style={styles.trendPanel}>
          <View style={styles.trendGrid}>
            {GENRES.map((genre) => {
              const score = getGenreTrendScore(genre);
              const status = getGenreTrendStatus(genre);
              return (
                <View key={genre} style={styles.trendCard}>
                  <Text style={[styles.trendGenre, { color: GENRE_COLORS[genre] }]}>{genre}</Text>
                  <View style={styles.trendBarBg}>
                    <View style={[styles.trendBarFill, {
                      width: `${score * 10}%`,
                      backgroundColor: status === 'trending' ? '#4CAF50' : status === 'fading' ? '#E94560' : '#A0A0B0',
                    }]} />
                  </View>
                  <View style={styles.trendStatus}>
                    {status === 'trending' && <Text style={styles.trendHot}>HOT</Text>}
                    {status === 'fading' && <Text style={styles.trendCooling}>COOLING</Text>}
                    <Ionicons
                      name={status === 'trending' ? 'arrow-up' : status === 'fading' ? 'arrow-down' : 'remove'}
                      size={12}
                      color={status === 'trending' ? '#4CAF50' : status === 'fading' ? '#E94560' : '#A0A0B0'}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D1A' },
  marketRow: { flexGrow: 0, paddingHorizontal: 12, paddingVertical: 8 },
  marketPill: { backgroundColor: '#1A1A2E', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, flexDirection: 'row', alignItems: 'center', gap: 4 },
  activePill: { backgroundColor: '#C9A84C' },
  lockedPill: { opacity: 0.4 },
  marketPillText: { color: '#A0A0B0', fontSize: 12, fontWeight: '600' },
  activePillText: { color: '#0D0D1A' },
  lockedPillText: { color: '#555570' },

  genreRow: { flexGrow: 0, paddingHorizontal: 12, paddingBottom: 8 },
  genreFilterPill: { backgroundColor: '#1A1A2E', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6, marginRight: 6 },
  activeGenrePill: { backgroundColor: '#2A2A3E', borderWidth: 1, borderColor: '#C9A84C' },
  genreFilterText: { color: '#555570', fontSize: 11, fontWeight: '600' },
  activeGenreText: { color: '#C9A84C' },

  chartList: { paddingHorizontal: 12 },
  chartRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A2E', borderRadius: 8, padding: 10, marginBottom: 4, borderLeftWidth: 3, borderLeftColor: 'transparent' },
  playerRow: { borderLeftColor: '#C9A84C', backgroundColor: '#1A1A2E' },
  chartPosition: { color: '#FFFFFF', fontSize: 16, fontWeight: '700', width: 40, textAlign: 'center' },
  chartInfo: { flex: 1, marginLeft: 8 },
  chartSong: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  chartArtist: { color: '#A0A0B0', fontSize: 11, marginTop: 1 },
  chartGenreBadge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, marginLeft: 8 },
  chartGenreText: { fontSize: 9, fontWeight: '600' },
  changeIndicator: { marginLeft: 6 },
  rocketHint: { marginLeft: 6 },
  emptyChart: { padding: 40, alignItems: 'center' },
  emptyText: { color: '#555570', fontSize: 13 },

  trendToggle: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderTopWidth: 1, borderTopColor: '#2A2A3E' },
  trendToggleText: { color: '#C9A84C', fontSize: 12, fontWeight: '600', flex: 1 },
  trendPanel: { backgroundColor: '#1A1A2E', padding: 12 },
  trendGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  trendCard: { width: '48%', backgroundColor: '#0D0D1A', borderRadius: 8, padding: 10 },
  trendGenre: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  trendBarBg: { height: 4, backgroundColor: '#2A2A3E', borderRadius: 2, marginBottom: 4 },
  trendBarFill: { height: 4, borderRadius: 2 },
  trendStatus: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  trendHot: { color: '#4CAF50', fontSize: 9, fontWeight: '700' },
  trendCooling: { color: '#E94560', fontSize: 9, fontWeight: '700' },
});
