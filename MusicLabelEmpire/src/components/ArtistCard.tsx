import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Artist } from '../types/game';

interface ArtistCardProps {
  artist: Artist;
  onPress?: () => void;
}

export default function ArtistCard({ artist, onPress }: ArtistCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.name}>{artist.name}</Text>
      <Text style={styles.genre}>{artist.primaryGenre}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1A1A2E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  name: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  genre: {
    color: '#A0A0B0',
    fontSize: 12,
    marginTop: 4,
  },
});
