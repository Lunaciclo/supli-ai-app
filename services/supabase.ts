import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScoredProduct } from './localScoring';

const PRODUCT_CACHE_PREFIX = '@vitascan_cache_product:';
const MEAL_HISTORY_KEY = '@vitascan_cache_meals';

export async function getCachedProduct(barcode: string): Promise<ScoredProduct | null> {
  try {
    const key = `${PRODUCT_CACHE_PREFIX}${barcode}`;
    const data = await AsyncStorage.getItem(key);
    if (data) {
      console.log(`[Cache Layer 1] Match found for barcode ${barcode}`);
      return JSON.parse(data) as ScoredProduct;
    }
  } catch (error) {
    console.error('[Cache Layer 1] Error getting product from cache:', error);
  }
  return null;
}

export async function saveProductToCache(product: ScoredProduct): Promise<void> {
  try {
    const key = `${PRODUCT_CACHE_PREFIX}${product.barcode}`;
    await AsyncStorage.setItem(key, JSON.stringify(product));
    console.log(`[Cache Layer 1] Saved product ${product.name} (${product.barcode}) to cache`);
  } catch (error) {
    console.error('[Cache Layer 1] Error saving product to cache:', error);
  }
}

export async function getMealHistory(): Promise<any[]> {
  try {
    const data = await AsyncStorage.getItem(MEAL_HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('[Cache Layer 1] Error getting meal history:', error);
    return [];
  }
}

export async function saveMealToHistory(meal: any): Promise<void> {
  try {
    const current = await getMealHistory();
    const updated = [meal, ...current];
    await AsyncStorage.setItem(MEAL_HISTORY_KEY, JSON.stringify(updated));
    console.log('[Cache Layer 1] Meal analysis saved to history');
  } catch (error) {
    console.error('[Cache Layer 1] Error saving meal to history:', error);
  }
}

export async function clearAllCache(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const cacheKeys = keys.filter(k => k.startsWith(PRODUCT_CACHE_PREFIX) || k === MEAL_HISTORY_KEY);
    await AsyncStorage.multiRemove(cacheKeys);
    console.log('[Cache Layer 1] All scan caches cleared');
  } catch (error) {
    console.error('[Cache Layer 1] Error clearing cache:', error);
  }
}
