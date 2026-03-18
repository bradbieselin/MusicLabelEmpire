import { Genre } from '../types/game';

export const GENRES: Genre[] = ['Pop', 'Hip-Hop', 'R&B', 'EDM', 'Country', 'Latin', 'Rock', 'K-Pop'];

export const GENRE_COLORS: Record<Genre, string> = {
  'Pop': '#FF69B4',
  'Hip-Hop': '#FF8C00',
  'R&B': '#9370DB',
  'EDM': '#00CED1',
  'Country': '#DAA520',
  'Latin': '#FF4500',
  'Rock': '#DC143C',
  'K-Pop': '#FF1493',
};
