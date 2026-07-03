import { GEMINI_API_KEY, USE_MOCK_FALLBACK } from '../constants/config';

export interface MealItem {
  name: string;
  amount: string;
  calories: number;
  protein: number;
}

export interface MealAnalysisResult {
  mealName: string;
  calories: number;
  macros: {
    proteins: number;
    carbs: number;
    fats: number;
    fiber: number;
  };
  rating: 'Excelente' | 'Bom' | 'Regular' | 'Inadequado';
  score: number; // 1-100
  components: MealItem[];
  feedback: string[];
  sources: { title: string; url: string }[];
}

export async function analyzeMealPlate(
  base64Image: string,
  userGoals: string[] = [],
  userDiet: string = 'balanced'
): Promise<MealAnalysisResult | null> {
  const isKeyConfigured = GEMINI_API_KEY && GEMINI_API_KEY !== 'AIzaSy...';

  if (!isKeyConfigured && USE_MOCK_FALLBACK) {
    console.log('[Meal Scan] API Key not configured. Loading high-fidelity meal mock data...');
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getMockMealAnalysis(userGoals, userDiet));
      }, 1500);
    });
  }

  if (!isKeyConfigured) {
    console.error('[Meal Scan] API Key is missing and mock fallback is disabled.');
    return null;
  }

  try {
    console.log('[Meal Scan] Uploading base64 plate image to Gemini for meal analysis...');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

    const promptText = `
      You are an expert sports nutritionist and dietitian.
      Analyze this image of a meal plate (Meu Prato). Estimate the foods present, portions, calories, and macros.
      Provide personalized feedback based on the user's fitness goals: [${userGoals.join(', ')}] and diet: "${userDiet}".
      All text and descriptions must be in Portuguese (Brazil).
      
      Response format MUST be a single raw JSON object matching this TypeScript structure:
      {
        "mealName": string (e.g. "Frango Grelhado com Arroz e Salada"),
        "calories": number (total calories),
        "macros": {
          "proteins": number (g),
          "carbs": number (g),
          "fats": number (g),
          "fiber": number (g)
        },
        "rating": "Excelente" | "Bom" | "Regular" | "Inadequado",
        "score": number (1 to 100 on how healthy it is and matches the user's goals),
        "components": [
          {
            "name": string (food name in Portuguese),
            "amount": string (estimated weight/portion, e.g. "150g"),
            "calories": number,
            "protein": number (g)
          }
        ],
        "feedback": string[] (3 bullet points of helpful, customized advice in Portuguese),
        "sources": [
          {
            "title": string (Title of the medical/nutrition source, e.g. from WHO or a specific study),
            "url": string (A real URL link to the source)
          }
        ]
      }
    `;

    const requestBody = {
      contents: [
        {
          parts: [
            { text: promptText },
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image
              }
            }
          ]
        }
      ],
      generationConfig: {
        responseMimeType: 'application/json'
      }
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Meal Scan] API Error: ${response.status} - ${errorText}`);
      return null;
    }

    const resJson = await response.json();
    const candidateText = resJson.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!candidateText) {
      console.error('[Meal Scan] Empty response candidate from Gemini.');
      return null;
    }

    console.log('[Meal Scan] Successfully parsed meal plate.');
    return JSON.parse(candidateText.trim()) as MealAnalysisResult;
  } catch (error) {
    console.error('[Meal Scan] Error during meal analysis:', error);
    if (USE_MOCK_FALLBACK) {
      console.log('[Meal Scan] API call failed. Using mock fallback...');
      return getMockMealAnalysis(userGoals, userDiet);
    }
  }
  return null;
}

function getMockMealAnalysis(goals: string[], diet: string): MealAnalysisResult {
  const isMuscleGoal = goals.includes('muscle') || goals.includes('energy');
  
  if (isMuscleGoal) {
    return {
      mealName: 'Prato Hipertrófico de Frango e Batata Doce',
      calories: 520,
      macros: {
        proteins: 42,
        carbs: 62,
        fats: 10,
        fiber: 8
      },
      rating: 'Excelente',
      score: 95,
      components: [
        { name: 'Peito de Frango Grelhado', amount: '150g', calories: 247, protein: 35 },
        { name: 'Batata Doce Cozida', amount: '200g', calories: 172, protein: 3.2 },
        { name: 'Brócolis e Cenoura no Vapor', amount: '100g', calories: 45, protein: 2.8 },
        { name: 'Azeite de Oliva (Fio)', amount: '6ml', calories: 56, protein: 0 }
      ],
      feedback: [
        'Excelente aporte proteico (42g) ideal para reconstrução de fibras e hipertrofia muscular.',
        'Carboidratos complexos de liberação lenta (batata doce) garantindo energia duradoura sem picos de insulina.',
        'Brócolis adiciona antioxidantes cruciais para a recuperação pós-treino e regulação do pH.'
      ],
      sources: [
        { title: 'International Society of Sports Nutrition position stand: protein and exercise', url: 'https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0177-8' }
      ]
    };
  } else {
    // Normal healthy diet
    return {
      mealName: 'Salada Termogênica com Salmão',
      calories: 380,
      macros: {
        proteins: 28,
        carbs: 18,
        fats: 22,
        fiber: 9
      },
      rating: 'Bom',
      score: 88,
      components: [
        { name: 'Filé de Salmão Grelhado', amount: '120g', calories: 232, protein: 25 },
        { name: 'Mix de Folhas Verdes (Alface, Rúcula)', amount: '80g', calories: 15, protein: 1.2 },
        { name: 'Tomate Cereja e Pepino', amount: '60g', calories: 20, protein: 0.8 },
        { name: 'Abacate picado', amount: '50g', calories: 80, protein: 1 },
        { name: 'Molho de Limão e Ervas', amount: '15ml', calories: 33, protein: 0 }
      ],
      feedback: [
        'Excelente refeição de baixo índice glicêmico, ótima para controle de peso e saciedade.',
        'Rico em ômega-3 proveniente do salmão, com potente ação anti-inflamatória corporal.',
        'A quantidade de gorduras saudáveis (abacate e salmão) auxilia na absorção de vitaminas lipossolúveis (A, D, E, K).'
      ],
      sources: [
        { title: 'Healthy diet - World Health Organization', url: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet' }
      ]
    };
  }
}
