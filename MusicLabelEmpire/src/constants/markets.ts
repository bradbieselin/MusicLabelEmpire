import { Market } from '../types/game';

export interface MarketConfig {
  name: Market;
  revenueRate: number;
  competition: number;
  bestGenres: string[];
  flag: string;
}

export const MARKETS: MarketConfig[] = [
  { name: 'US', revenueRate: 1.0, competition: 90, bestGenres: ['Pop', 'Hip-Hop', 'Country'], flag: '🇺🇸' },
  { name: 'UK', revenueRate: 0.85, competition: 75, bestGenres: ['Pop', 'Rock', 'EDM'], flag: '🇬🇧' },
  { name: 'Europe', revenueRate: 0.7, competition: 60, bestGenres: ['EDM', 'Pop', 'Rock'], flag: '🇪🇺' },
  { name: 'Latin America', revenueRate: 0.75, competition: 55, bestGenres: ['Latin', 'Pop'], flag: '🌎' },
  { name: 'Asia', revenueRate: 0.85, competition: 80, bestGenres: ['K-Pop', 'EDM', 'Pop'], flag: '🌏' },
  { name: 'Global', revenueRate: 1.5, competition: 100, bestGenres: ['Pop', 'Hip-Hop', 'EDM'], flag: '🌍' },
];
