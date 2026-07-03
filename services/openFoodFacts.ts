import { analyzeProduct, ScoredProduct, ProductNutrition } from './localScoring';

export async function lookupBarcodeOFF(barcode: string): Promise<ScoredProduct | null> {
  try {
    console.log(`[OFF Layer 2] Initiating fetch for barcode: ${barcode}`);
    const res = await fetch(
      `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`,
      { headers: { 'User-Agent': 'SupliAI/1.0' } }
    );
    
    if (!res.ok) {
      console.log(`[OFF Layer 2] HTTP error: ${res.status}`);
      return null;
    }

    const json = await res.json();
    if (json.status === 1 && json.product) {
      const p = json.product;
      console.log(`[OFF Layer 2] Match found in OFF: ${p.product_name || 'Unnamed Product'}`);

      // Extract nutrients per 100g
      const nutriments = p.nutriments || {};
      const nutrition: ProductNutrition = {
        energyCal: nutriments['energy-kcal_100g'] || nutriments.energy_100g || 0,
        carbs: nutriments.carbohydrates_100g || 0,
        sugars: nutriments.sugars_100g || 0,
        proteins: nutriments.proteins_100g || 0,
        fats: nutriments.fat_100g || 0,
        saturatedFats: nutriments['saturated-fat_100g'] || 0,
        sodium: nutriments.sodium_100g ? Math.round(nutriments.sodium_100g * 1000) : 0, // Convert g to mg
        fiber: nutriments.fiber_100g || 0
      };

      const name = p.product_name || p.product_name_en || p.product_name_pt || 'Produto sem nome';
      const brand = p.brands ? p.brands.split(',')[0].trim() : 'Marca desconhecida';
      const ingredientsText = p.ingredients_text || p.ingredients_text_pt || p.ingredients_text_en || '';

      // Run our localized scoring algorithm on the product
      const scored = analyzeProduct(barcode, name, brand, ingredientsText, nutrition);
      return scored;
    }
    
    console.log(`[OFF Layer 2] Barcode ${barcode} not found in database`);
  } catch (error) {
    console.error('[OFF Layer 2] Error looking up barcode in OFF:', error);
  }
  return null;
}
