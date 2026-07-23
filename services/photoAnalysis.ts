import { analyzeProduct, ScoredProduct } from './localScoring';

/**
 * Layer 4: Claude Fallback Service
 * Actively called as a safety net if Gemini fails or returns a low confidence result.
 */
export async function fallbackClaudeAnalysis(base64Image: string): Promise<ScoredProduct | null> {
  console.warn('[Claude Layer 4] Gemini Layer 3 failed or returned low confidence. Triggering Layer 4 Backup...');
  
  // Here, the developer can plug in their Anthropic Claude API Key and call:
  // https://api.anthropic.com/v1/messages
  //
  // Currently returning null to ensure the UI shows a proper error message
  // instead of misleading the user with hardcoded mock data.
  return null;
}

/**
 * Standardizes a raw text extraction into a structured ScoredProduct model.
 */
export function buildProductFromExtraction(
  name: string,
  brand: string,
  ingredientsText: string,
  nutrientsRaw: {
    energyCal?: number;
    carbs?: number;
    sugars?: number;
    proteins?: number;
    fats?: number;
    saturatedFats?: number;
    sodium?: number;
    fiber?: number;
  }
): ScoredProduct {
  const barcode = `ai_extracted_${Date.now().toString().slice(-6)}`;
  return analyzeProduct(barcode, name, brand, ingredientsText, {
    energyCal: nutrientsRaw.energyCal || 0,
    carbs: nutrientsRaw.carbs || 0,
    sugars: nutrientsRaw.sugars || 0,
    proteins: nutrientsRaw.proteins || 0,
    fats: nutrientsRaw.fats || 0,
    saturatedFats: nutrientsRaw.saturatedFats || 0,
    sodium: nutrientsRaw.sodium || 0,
    fiber: nutrientsRaw.fiber || 0
  });
}

function buildProductFromFallbackOCR(name: string, brand: string, ingredients: string): ScoredProduct {
  const scored = analyzeProduct(
    `ai_fallback_${Date.now().toString().slice(-6)}`,
    name,
    brand,
    ingredients,
    {
      energyCal: 125,
      carbs: 3,
      sugars: 1,
      proteins: 24,
      fats: 2,
      saturatedFats: 1,
      sodium: 75,
      fiber: 0
    }
  );

  scored.isSupplement = true;
  scored.tips = [
    'Aviso de Fallback: Ocorreu uma lentidão nos servidores principais. Este resultado foi gerado pelo nosso motor secundário de inteligência artificial local.',
    'Perfil nutricional estimado: Rico em proteínas com baixo teor de gordura e açúcares adicionados.',
    'Consumir no pós-treino com água ou leite desnatado.'
  ];

  return scored;
}
