import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Leaderboard queries
export async function fetchLabelValueLeaderboard() {
  const { data, error } = await supabase
    .from('leaderboard_snapshots')
    .select('player_id, label_value, players(username)')
    .order('label_value', { ascending: false })
    .limit(100);

  if (error) {
    console.warn('[Supabase] Leaderboard fetch error:', error);
    return [];
  }
  return data || [];
}

export async function fetchWeeklyStreamsLeaderboard() {
  const startOfWeek = getStartOfWeek();
  const { data, error } = await supabase
    .from('leaderboard_snapshots')
    .select('player_id, weekly_streams, players(username)')
    .eq('week_of', startOfWeek)
    .order('weekly_streams', { ascending: false })
    .limit(100);

  if (error) {
    console.warn('[Supabase] Weekly streams fetch error:', error);
    return [];
  }
  return data || [];
}

export async function fetchChartKingsLeaderboard() {
  const startOfWeek = getStartOfWeek();
  const { data, error } = await supabase
    .from('leaderboard_snapshots')
    .select('player_id, chart_kings, players(username)')
    .eq('week_of', startOfWeek)
    .order('chart_kings', { ascending: false })
    .limit(100);

  if (error) {
    console.warn('[Supabase] Chart kings fetch error:', error);
    return [];
  }
  return data || [];
}

export async function upsertLeaderboardSnapshot(
  playerId: string,
  labelValue: number,
  weeklyStreams: number,
  chartKings: number
) {
  const startOfWeek = getStartOfWeek();
  const { error } = await supabase
    .from('leaderboard_snapshots')
    .upsert({
      player_id: playerId,
      label_value: labelValue,
      weekly_streams: weeklyStreams,
      chart_kings: chartKings,
      week_of: startOfWeek,
    }, { onConflict: 'player_id,week_of' });

  if (error) {
    console.warn('[Supabase] Leaderboard upsert error:', error);
  }
}

export async function saveCloudGameState(playerId: string, saveData: object) {
  const { error } = await supabase
    .from('game_saves')
    .upsert({
      player_id: playerId,
      save_data: saveData,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'player_id' });

  if (error) {
    console.warn('[Supabase] Cloud save error:', error);
  }
}

export async function loadCloudGameState(playerId: string) {
  const { data, error } = await supabase
    .from('game_saves')
    .select('save_data, updated_at')
    .eq('player_id', playerId)
    .single();

  if (error) {
    console.warn('[Supabase] Cloud load error:', error);
    return null;
  }
  return data;
}

export async function createOrGetPlayer(authId: string, username: string) {
  // Try to get existing player
  const { data: existing } = await supabase
    .from('players')
    .select('*')
    .eq('auth_id', authId)
    .single();

  if (existing) return existing;

  // Create new player
  const { data: newPlayer, error } = await supabase
    .from('players')
    .insert({ auth_id: authId, username })
    .select()
    .single();

  if (error) {
    console.warn('[Supabase] Create player error:', error);
    return null;
  }
  return newPlayer;
}

function getStartOfWeek(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday.toISOString().split('T')[0];
}
