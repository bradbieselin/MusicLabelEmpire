import { Platform } from 'react-native';
import { useAuthStore } from '../store/authStore';

// RevenueCat product IDs
export const PRODUCTS = {
  AD_FREE: 'music_label_adfree',
  STARTER_PACK: 'music_label_starter',
  DIAMONDS_SM: 'music_label_diamonds_sm',
  DIAMONDS_LG: 'music_label_diamonds_lg',
  GOLD_PASS: 'music_label_gold_pass',
} as const;

export const ENTITLEMENTS = {
  AD_FREE: 'ad_free',
  GOLD_PASS: 'gold_pass',
} as const;

let isInitialized = false;

export async function initializePurchases(userId: string): Promise<void> {
  try {
    // In real build:
    // const Purchases = (await import('react-native-purchases')).default;
    // const apiKey = Platform.OS === 'ios'
    //   ? process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_IOS || ''
    //   : '';
    // await Purchases.configure({ apiKey, appUserID: userId });
    // isInitialized = true;

    // Dev: simulate
    isInitialized = true;
    console.log('[Purchases] Initialized for user:', userId);
  } catch (e) {
    console.warn('[Purchases] Init error:', e);
  }
}

export async function purchaseProduct(productId: string): Promise<boolean> {
  if (!isInitialized) {
    console.warn('[Purchases] Not initialized');
    return false;
  }

  try {
    // In real build:
    // const Purchases = (await import('react-native-purchases')).default;
    // const { customerInfo } = await Purchases.purchaseProduct(productId);
    // await syncEntitlements(customerInfo);
    // return true;

    // Dev: simulate
    console.log('[Purchases] Purchase:', productId);
    return true;
  } catch (e: any) {
    if (e?.userCancelled) return false;
    console.warn('[Purchases] Purchase error:', e);
    return false;
  }
}

export async function restorePurchases(): Promise<boolean> {
  try {
    // In real build:
    // const Purchases = (await import('react-native-purchases')).default;
    // const customerInfo = await Purchases.restorePurchases();
    // await syncEntitlements(customerInfo);
    // return true;

    // Dev: simulate
    console.log('[Purchases] Restored');
    return true;
  } catch (e) {
    console.warn('[Purchases] Restore error:', e);
    return false;
  }
}

export async function checkEntitlement(entitlement: string): Promise<boolean> {
  try {
    // In real build:
    // const Purchases = (await import('react-native-purchases')).default;
    // const customerInfo = await Purchases.getCustomerInfo();
    // return customerInfo.entitlements.active[entitlement] !== undefined;

    // Dev: simulate from store
    const authStore = useAuthStore.getState();
    if (entitlement === ENTITLEMENTS.AD_FREE) return authStore.isAdFree;
    if (entitlement === ENTITLEMENTS.GOLD_PASS) return authStore.hasGoldPass;
    return false;
  } catch (e) {
    console.warn('[Purchases] Check entitlement error:', e);
    return false;
  }
}

// Sync entitlements from RevenueCat customer info to local auth store
async function syncEntitlements(customerInfo: any): Promise<void> {
  const authStore = useAuthStore.getState();
  const active = customerInfo?.entitlements?.active || {};

  authStore.setAdFree(active[ENTITLEMENTS.AD_FREE] !== undefined);
  authStore.setGoldPass(active[ENTITLEMENTS.GOLD_PASS] !== undefined);
}
