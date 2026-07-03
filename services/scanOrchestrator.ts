import { getCachedProduct, saveProductToCache } from './supabase';
import { lookupBarcodeOFF } from './openFoodFacts';
import { analyzeLabelPhoto } from './geminiAnalysis';
import { fallbackClaudeAnalysis } from './photoAnalysis';
import { ScoredProduct } from './localScoring';

/**
 * ⚡ Scan Orchestrator (Core Brain of the hybrid system)
 * Implements the 4-Layer Hybrid system to balance speed, cost, and accuracy:
 * - Layer 1: Supabase / AsyncStorage Cache ($0.00)
 * - Layer 2: Open Food Facts API ($0.00)
 * - Layer 3: Gemini 2.0 Flash AI (~$0.0003)
 * - Layer 4: Claude Sonnet Fallback AI (~$0.003)
 */

/**
 * Orchestrates barcode scanning lookup
 */
export async function scanBarcode(barcode: string): Promise<ScoredProduct | null> {
  console.log(`[Orchestrator] Starting 4-Layer lookup for barcode: ${barcode}`);

  // ---- Layer 1: Cache Check ----
  try {
    const cached = await getCachedProduct(barcode);
    if (cached) {
      console.log('[Orchestrator] Layer 1 Cache Match! Returning instantly.');
      return cached;
    }
  } catch (err) {
    console.error('[Orchestrator] Layer 1 error, proceeding to Layer 2:', err);
  }

  // ---- Layer 2: Open Food Facts API ----
  try {
    const offProduct = await lookupBarcodeOFF(barcode);
    if (offProduct) {
      console.log('[Orchestrator] Layer 2 Open Food Facts Match! Saving to Layer 1 cache and returning.');
      await saveProductToCache(offProduct);
      return offProduct;
    }
  } catch (err) {
    console.error('[Orchestrator] Layer 2 error, proceeding to Layer 3:', err);
  }

  // If a barcode is completely unknown to OFF, we return null to advise the user to do a Label Photo Scan!
  console.log('[Orchestrator] Barcode lookup failed across Layer 1 and 2. Advising user to use Label Photo Scan.');
  return null;
}

/**
 * Orchestrates package label photo scanning using Generative AI (Gemini & Claude Fallback)
 */
export async function scanPhoto(base64Image: string): Promise<ScoredProduct | null> {
  console.log('[Orchestrator] Starting AI-powered package label scan...');

  // ---- Layer 3: Gemini 2.0 Flash ----
  try {
    const geminiResult = await analyzeLabelPhoto(base64Image);
    if (geminiResult) {
      console.log('[Orchestrator] Layer 3 Gemini Match! Saving to Layer 1 cache and returning.');
      await saveProductToCache(geminiResult);
      return geminiResult;
    }
  } catch (err) {
    console.error('[Orchestrator] Layer 3 Gemini failed, triggering Layer 4 fallback:', err);
  }

  // ---- Layer 4: Claude Fallback ----
  try {
    const claudeResult = await fallbackClaudeAnalysis(base64Image);
    if (claudeResult) {
      console.log('[Orchestrator] Layer 4 Claude Match! Saving to Layer 1 cache and returning.');
      await saveProductToCache(claudeResult);
      return claudeResult;
    }
  } catch (err) {
    console.error('[Orchestrator] Layer 4 Claude fallback failed:', err);
  }

  console.error('[Orchestrator] All 4 layers failed to scan package label photo.');
  return null;
}
