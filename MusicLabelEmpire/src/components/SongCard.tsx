import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Song } from '../types/game';

interface SongCardProps {
  song: Song;
  artistName?: string;
}

export default function SongCard({ song, artistName }: SongCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{song.title}</Text>
      {artistName && <Text style={styles.artist}>{artistName}</Text>}
      <Text style={styles.genre}>{song.genre} - {song.market}</Text>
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
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  artist: {
    color: '#C9A84C',
    fontSize: 13,
    marginTop: 2,
  },
  genre: {
    color: '#A0A0B0',
    fontSize: 12,
    marginTop: 4,
  },
});
