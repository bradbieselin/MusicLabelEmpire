import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import { supabase, createOrGetPlayer } from '../lib/supabase';

interface AuthScreenProps {
  onComplete: () => void;
}

export default function AuthScreen({ onComplete }: AuthScreenProps) {
  const setUser = useAuthStore((s) => s.setUser);
  const setGuest = useAuthStore((s) => s.setGuest);

  const handleGoogleSignIn = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
      });
      if (error) throw error;
      // Handle OAuth redirect and user creation
      const session = await supabase.auth.getSession();
      if (session.data.session) {
        const user = session.data.session.user;
        const player = await createOrGetPlayer(user.id, user.email || 'Player');
        if (player) {
          setUser(player.id, user.id, player.username);
        }
      }
      onComplete();
    } catch (e) {
      console.warn('[Auth] Google sign-in error:', e);
    }
  };

  const handleAppleSignIn = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'apple',
      });
      if (error) throw error;
      const session = await supabase.auth.getSession();
      if (session.data.session) {
        const user = session.data.session.user;
        const player = await createOrGetPlayer(user.id, user.email || 'Player');
        if (player) {
          setUser(player.id, user.id, player.username);
        }
      }
      onComplete();
    } catch (e) {
      console.warn('[Auth] Apple sign-in error:', e);
    }
  };

  const handleGuestMode = () => {
    setGuest();
    onComplete();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Ionicons name="musical-notes" size={60} color="#C9A84C" />
        <Text style={styles.title}>MUSIC LABEL EMPIRE</Text>
        <Text style={styles.subtitle}>Sign in to save your progress and compete on leaderboards</Text>

        <View style={styles.buttons}>
          <TouchableOpacity style={styles.googleButton} onPress={handleGoogleSignIn}>
            <Ionicons name="logo-google" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Sign in with Google</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.appleButton} onPress={handleAppleSignIn}>
            <Ionicons name="logo-apple" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Sign in with Apple</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.guestButton} onPress={handleGuestMode}>
            <Text style={styles.guestText}>Play as Guest</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.note}>
          Guest players cannot access leaderboards or cloud saves
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D1A' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  title: { color: '#C9A84C', fontSize: 28, fontWeight: '700', marginTop: 16, letterSpacing: 2 },
  subtitle: { color: '#A0A0B0', fontSize: 14, textAlign: 'center', marginTop: 8, marginBottom: 40 },
  buttons: { width: '100%', gap: 12 },
  googleButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#4285F4', borderRadius: 12, padding: 16 },
  appleButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#333', borderRadius: 12, padding: 16 },
  guestButton: { alignItems: 'center', padding: 16 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  guestText: { color: '#A0A0B0', fontSize: 14, textDecorationLine: 'underline' },
  note: { color: '#555570', fontSize: 11, textAlign: 'center', marginTop: 24 },
});
