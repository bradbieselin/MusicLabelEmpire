import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { purchaseProduct, PRODUCTS } from '../lib/purchases';
import { useGameStore } from '../store/gameStore';
import { useAuthStore } from '../store/authStore';

type OfferType = 'starter' | 'gold_pass' | 'ad_free';

interface IAPOfferModalProps {
  visible: boolean;
  offerType: OfferType;
  onDismiss: () => void;
}

const OFFER_CONFIG: Record<OfferType, {
  title: string;
  subtitle: string;
  price: string;
  productId: string;
  benefits: string[];
  icon: string;
}> = {
  starter: {
    title: 'STARTER PACK',
    subtitle: 'Kickstart your empire',
    price: '$1.99',
    productId: PRODUCTS.STARTER_PACK,
    benefits: ['500 Diamonds', '5,000 Hype', '1 Rare Artist'],
    icon: 'rocket',
  },
  gold_pass: {
    title: 'GOLD PASS',
    subtitle: 'The mogul experience',
    price: '$9.99/mo',
    productId: PRODUCTS.GOLD_PASS,
    benefits: ['300 Diamonds daily', '2x Offline Income Cap', 'Gold Office Theme'],
    icon: 'star',
  },
  ad_free: {
    title: 'AD-FREE',
    subtitle: 'Uninterrupted gameplay',
    price: '$4.99',
    productId: PRODUCTS.AD_FREE,
    benefits: ['No interstitial ads', 'Rewarded ads still available', 'One-time purchase'],
    icon: 'shield-checkmark',
  },
};

export default function IAPOfferModal({ visible, offerType, onDismiss }: IAPOfferModalProps) {
  const config = OFFER_CONFIG[offerType];

  const handlePurchase = async () => {
    const success = await purchaseProduct(config.productId);
    if (success) {
      // Apply rewards for starter pack
      if (offerType === 'starter') {
        const state = useGameStore.getState();
        useGameStore.setState({
          diamonds: state.diamonds + 500,
          hype: state.hype + 5000,
        });
        // Also sign a rare artist - handled in calling code
      }

      if (offerType === 'ad_free') {
        useAuthStore.getState().setAdFree(true);
      }

      if (offerType === 'gold_pass') {
        useAuthStore.getState().setGoldPass(true);
      }
    }
    onDismiss();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <TouchableOpacity style={styles.dismissButton} onPress={onDismiss}>
            <Ionicons name="close" size={24} color="#A0A0B0" />
          </TouchableOpacity>

          <Ionicons name={config.icon as any} size={44} color="#C9A84C" />
          <Text style={styles.title}>{config.title}</Text>
          <Text style={styles.subtitle}>{config.subtitle}</Text>

          <View style={styles.benefitsList}>
            {config.benefits.map((benefit, i) => (
              <View key={i} style={styles.benefitRow}>
                <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
                <Text style={styles.benefitText}>{benefit}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity style={styles.purchaseButton} onPress={handlePurchase}>
            <Text style={styles.purchaseText}>{config.price}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modal: { backgroundColor: '#1A1A2E', borderRadius: 20, padding: 28, alignItems: 'center', width: '100%', borderWidth: 1, borderColor: '#C9A84C' },
  dismissButton: { position: 'absolute', top: 12, right: 12, padding: 4 },
  title: { color: '#C9A84C', fontSize: 24, fontWeight: '700', marginTop: 12, letterSpacing: 1 },
  subtitle: { color: '#A0A0B0', fontSize: 14, marginTop: 4, marginBottom: 20 },
  benefitsList: { width: '100%', gap: 10, marginBottom: 24 },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  benefitText: { color: '#FFFFFF', fontSize: 15 },
  purchaseButton: { backgroundColor: '#C9A84C', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 40, width: '100%', alignItems: 'center' },
  purchaseText: { color: '#0D0D1A', fontSize: 18, fontWeight: '700' },
});
