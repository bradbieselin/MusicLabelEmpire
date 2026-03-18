import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { formatCurrency } from '../utils/formatting';

interface OfflineIncomeModalProps {
  visible: boolean;
  amount: number;
  onCollect: () => void;
  onCollectDouble: () => void;
  onDismiss: () => void;
}

export default function OfflineIncomeModal({
  visible,
  amount,
  onCollect,
  onCollectDouble,
  onDismiss,
}: OfflineIncomeModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onDismiss}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>While you were away...</Text>
          <Text style={styles.subtitle}>Your label earned</Text>
          <Text style={styles.amount}>${formatCurrency(amount)}</Text>

          <TouchableOpacity style={styles.collectButton} onPress={onCollect}>
            <Text style={styles.collectText}>COLLECT</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.doubleButton} onPress={onCollectDouble}>
            <Text style={styles.doubleText}>2X WITH AD</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#1A1A2E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 32,
    alignItems: 'center',
  },
  title: {
    color: '#A0A0B0',
    fontSize: 16,
    marginBottom: 4,
  },
  subtitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  amount: {
    color: '#C9A84C',
    fontSize: 36,
    fontWeight: '700',
    marginBottom: 24,
  },
  collectButton: {
    backgroundColor: '#2D5A27',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 48,
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
  },
  collectText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  doubleButton: {
    backgroundColor: '#C9A84C',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 48,
    width: '100%',
    alignItems: 'center',
  },
  doubleText: {
    color: '#0D0D1A',
    fontSize: 16,
    fontWeight: '700',
  },
});
