export interface ProductNutrition {
  energyCal?: number;       // Calories per 100g
  carbs?: number;           // Carbs per 100g
  sugars?: number;          // Sugars per 100g
  proteins?: number;        // Proteins per 100g
  fats?: number;            // Total Fats per 100g
  saturatedFats?: number;   // Saturated Fats per 100g
  sodium?: number;          // Sodium in mg per 100g
  fiber?: number;           // Fiber per 100g
}

export interface ScoredProduct {
  barcode: string;
  name: string;
  brand: string;
  ingredients: string;
  isSupplement: boolean;
  score: number;             // 1-100
  verdict: string;           // Excellent, Good, Regular, Bad
  novaClass: 1 | 2 | 3 | 4;  // NOVA classification
  anvisaAlerts: string[];    // Alerts (e.g., "Alto em Açúcar")
  nutrition: ProductNutrition;
  tips: string[];
  studies: Array<{ title: string; journal: string; year: string; url?: string }>;
}

// Common ultra-processed food additives
const ULTRA_PROCESSED_ADDITIVES = [
  'benzoato', 'sorbato', 'nitrito', 'nitrato', 'bha', 'bht', // Preservatives
  'aspartame', 'sucralose', 'sacarina', 'ciclamato', 'acessulfame', 'eritritol', 'xilitol', 'maltitol', // Sweeteners
  'glutamato', 'tartrazina', 'crepusculo', 'eritrosina', 'amaranto', // Flavor/Color
  'monoglicerideos', 'polissorbato', 'carboximetilcelulose', 'carragena', // Emulsifiers
  'xarope de milho', 'maltodextrina', 'gordura hidrogenada', 'oleo vegetal hidrogenado' // Sugars/Fats
];

// Common beneficial ingredients in supplements
const ACTIVE_SUPPLEMENT_INGREDIENTS = [
  'whey', 'proteina do soro', 'creatina', 'creatine', 'glutamina', 'bcaa', 'leucina', 'valina', 'isoleucina',
  'colageno', 'collagen', 'vitamina', 'vitamin', 'mineral', 'omega', 'calcio', 'magnesio', 'zinco', 'cafeina'
];

export function analyzeProduct(
  barcode: string,
  name: string,
  brand: string,
  ingredientsText: string,
  nutrition: ProductNutrition = {}
): ScoredProduct {
  const ingredients = ingredientsText ? ingredientsText.toLowerCase() : '';
  const productName = name ? name.toLowerCase() : '';
  
  // 1. Determine if Supplement
  const isSupplement = 
    productName.includes('whey') || 
    productName.includes('creatina') || 
    productName.includes('creatine') ||
    productName.includes('suplemento') || 
    productName.includes('protein') ||
    productName.includes('bcaa') ||
    productName.includes('glutamina') ||
    ACTIVE_SUPPLEMENT_INGREDIENTS.some(ing => ingredients.includes(ing) && ingredients.split(',').length < 8);

  // 2. Determine NOVA Classification
  let novaClass: 1 | 2 | 3 | 4 = 1;
  
  if (isSupplement) {
    novaClass = 3; // Supplements are typically processed/formulated
  } else {
    const hasIndustrialAdditives = ULTRA_PROCESSED_ADDITIVES.some(add => ingredients.includes(add));
    const ingredientCount = ingredientsText ? ingredientsText.split(/,|\be\b/).length : 1;

    if (hasIndustrialAdditives || ingredientCount > 7 || productName.includes('refrigerante') || productName.includes('salgadinho') || productName.includes('bolacha')) {
      novaClass = 4; // Ultra-processed
    } else if (ingredientCount >= 3 && ingredientCount <= 7) {
      novaClass = 3; // Processed
    } else if (ingredients.includes('sal') || ingredients.includes('acucar') || ingredients.includes('oleo') || ingredients.includes('manteiga')) {
      novaClass = 2; // Processed culinary ingredients
    } else {
      novaClass = 1; // Unprocessed or minimally processed
    }
  }

  // 3. ANVISA Alerts (Alerts for high thresholds per 100g)
  const anvisaAlerts: string[] = [];
  
  // ANVISA limits for solid foods (RDC 429/2020)
  const sugarThreshold = 15;        // g/100g
  const satFatThreshold = 6;        // g/100g
  const sodiumThreshold = 600;      // mg/100g (or 15mg per g)

  if (nutrition.sugars && nutrition.sugars >= sugarThreshold) {
    anvisaAlerts.push('Alto em Açúcar Adicionado');
  }
  if (nutrition.saturatedFats && nutrition.saturatedFats >= satFatThreshold) {
    anvisaAlerts.push('Alto em Gordura Saturada');
  }
  if (nutrition.sodium && nutrition.sodium >= sodiumThreshold) {
    anvisaAlerts.push('Alto em Sódio');
  }

  // Additives alerts
  if (ingredients.includes('aspartame') || ingredients.includes('sucralose')) {
    anvisaAlerts.push('Contém Adoçantes Artificiais');
  }
  if (ingredients.includes('gordura hidrogenada') || ingredients.includes('oleo vegetal hidrogenado')) {
    anvisaAlerts.push('Contém Gordura Trans');
  }

  // 4. Calculate Score (1-100)
  let score = 80; // Baseline

  if (isSupplement) {
    score = 85; // Supplements start slightly higher
    // Penalize artificial additives in supplements
    if (ingredients.includes('sucralose') || ingredients.includes('aspartame')) score -= 8;
    if (ingredients.includes('corante') || ingredients.includes('aroma artificial')) score -= 5;
    if (ingredients.includes('maltodextrina') && !productName.includes('hypercalorico')) score -= 10;
    
    // Reward high protein / pure profiles
    if (productName.includes('isolado') || productName.includes('isolate') || ingredients.includes('isolada')) score += 8;
    if (productName.includes('creatina monohidratada') || productName.includes('creapure')) score += 7;
  } else {
    // Standard food scoring
    // NOVA penalties
    if (novaClass === 4) score -= 35;
    else if (novaClass === 3) score -= 15;
    else if (novaClass === 2) score -= 5;
    else if (novaClass === 1) score += 10;

    // Nutrient penalties / rewards
    if (nutrition.sugars) {
      if (nutrition.sugars > 20) score -= 15;
      else if (nutrition.sugars > 10) score -= 8;
    }
    if (nutrition.saturatedFats && nutrition.saturatedFats > 8) {
      score -= 10;
    }
    if (nutrition.sodium && nutrition.sodium > 800) {
      score -= 12;
    }
    if (nutrition.fiber && nutrition.fiber > 3) {
      score += Math.min(nutrition.fiber * 2, 10); // Reward fiber
    }
    if (nutrition.proteins && nutrition.proteins > 10) {
      score += Math.min(nutrition.proteins * 0.5, 8); // Reward protein
    }
  }

  // Clamp score
  score = Math.max(1, Math.min(100, Math.round(score)));

  // 5. Verdict
  let verdict = 'Regular';
  if (score >= 85) verdict = 'Excelente';
  else if (score >= 70) verdict = 'Bom';
  else if (score >= 50) verdict = 'Regular';
  else verdict = 'Ruim';

  // 6. Tips & Studies (Standard fallbacks, GEMINI will overwrite these if Layer 3 is hit)
  const tips: string[] = [];
  const studies: Array<{ title: string; journal: string; year: string; url?: string }> = [];

  if (isSupplement) {
    tips.push('Consumir preferencialmente próximo aos horários de treino para melhor absorção.');
    tips.push('Mantenha uma hidratação adequada ao usar suplementos proteicos ou creatina.');
    
    studies.push({
      title: 'Effects of protein supplementation on muscle mass and strength',
      journal: 'British Journal of Sports Medicine',
      year: '2018'
    });
  } else {
    if (novaClass === 4) {
      tips.push('Alimento ultraprocessado. Evite o consumo diário devido ao impacto metabólico.');
      tips.push('Substitua por versões caseiras ou alimentos in natura equivalentes.');
      
      studies.push({
        title: 'Ultra-processed food consumption and risk of type 2 diabetes',
        journal: 'JAMA Internal Medicine',
        year: '2020'
      });
    } else {
      tips.push('Alimento saudável para incluir no seu dia a dia.');
      tips.push('Combine com fontes de fibra para menor índice glicêmico.');
      
      studies.push({
        title: 'Dietary habits and long-term health outcomes',
        journal: 'The Lancet',
        year: '2021'
      });
    }
  }

  return {
    barcode,
    name,
    brand,
    ingredients: ingredientsText || 'Informação não disponível',
    isSupplement,
    score,
    verdict,
    novaClass,
    anvisaAlerts,
    nutrition: {
      energyCal: nutrition.energyCal || 0,
      carbs: nutrition.carbs || 0,
      sugars: nutrition.sugars || 0,
      proteins: nutrition.proteins || 0,
      fats: nutrition.fats || 0,
      saturatedFats: nutrition.saturatedFats || 0,
      sodium: nutrition.sodium || 0,
      fiber: nutrition.fiber || 0,
    },
    tips,
    studies
  };
}
