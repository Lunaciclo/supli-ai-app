import { GEMINI_API_KEY, USE_MOCK_FALLBACK } from '../constants/config';
import { analyzeProduct, ScoredProduct, ProductNutrition } from './localScoring';
import { Alert } from 'react-native';

interface GeminiExtraction {
  name: string;
  brand: string;
  ingredients: string;
  isSupplement: boolean;
  nutrition: ProductNutrition;
  tips: string[];
  studies: Array<{ title: string; journal: string; year: string; url?: string }>;
}

export async function analyzeLabelPhoto(base64Image: string): Promise<ScoredProduct | null> {
  const isKeyConfigured = Boolean(GEMINI_API_KEY && GEMINI_API_KEY?.trim() !== '');

  if (!isKeyConfigured && USE_MOCK_FALLBACK) {
    console.log('[Gemini Layer 3] API Key not configured. Loading high-fidelity mock data...');
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockProduct = getMockScoredProduct();
        resolve(mockProduct);
      }, 1500); // Simulate network latency
    });
  }

  if (!isKeyConfigured) {
    console.error('[Gemini Layer 3] API Key is missing and mock fallback is disabled.');
    return null;
  }

  try {
    console.log('[Gemini Layer 3] Uploading base64 label image to Gemini Robotics ER 1.6 Preview...');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-robotics-er-1.6-preview:generateContent?key=${GEMINI_API_KEY}`;
    
    const promptText = `
      You are an expert food science, dietetics, and supplement analysis assistant.
      Analyze this food or supplement package label image. Extract and return the details strictly as a JSON object.
      All text must be in Portuguese (Brazil) since the app is targeted at Brazilian users.
      
      Extract the following fields:
      1. "name": The clean name of the product (e.g. "Whey Protein 100% Concentrado").
      2. "brand": The brand name of the product.
      3. "ingredients": The complete ingredients list in Portuguese, cleaned and formatted.
      4. "isSupplement": A boolean, set to true if the product is a dietary supplement (e.g. Creatine, Whey, Multivitamins, Pre-workouts) or false if it is a general food item.
      5. "nutrition": An object containing the nutrients per 100g (or 100ml for liquids):
         - "energyCal": Calories (kcal) as a number.
         - "carbs": Carbohydrates (g) as a number.
         - "sugars": Sugars (g) as a number.
         - "proteins": Proteins (g) as a number.
         - "fats": Total Fats (g) as a number.
         - "saturatedFats": Saturated Fats (g) as a number.
         - "sodium": Sodium (mg) as a number.
         - "fiber": Dietary Fiber (g) as a number.
         All nutritional numbers should be estimated based on standard product compositions if not clearly visible.
      6. "tips": Array of 3 high-quality, practical dietary tips customized to the product's composition.
      7. "studies": Array of 2 real or highly plausible scientific studies/articles relevant to these ingredients, including:
         - "title": Title of the study/article.
         - "journal": Scientific journal name (e.g., "The Journal of Nutrition", "BJSM").
         - "year": Year of publication.
         - "url": A real, valid URL link to the study or a related health authority page (e.g., PubMed, WHO).

      Response format MUST be a single raw JSON object matching this TypeScript structure:
      {
        "name": string,
        "brand": string,
        "ingredients": string,
        "isSupplement": boolean,
        "nutrition": {
          "energyCal": number,
          "carbs": number,
          "sugars": number,
          "proteins": number,
          "fats": number,
          "saturatedFats": number,
          "sodium": number,
          "fiber": number
        },
        "tips": string[],
        "studies": { title: string, journal: string, year: string, url: string }[]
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
      console.error(`[Gemini Layer 3] API Error: ${response.status} - ${errorText}`);
      
      let msg = errorText;
      try {
        const errJson = JSON.parse(errorText);
        if (errJson.error && errJson.error.message) {
          msg = errJson.error.message;
        }
      } catch (e) {}
      
      Alert.alert('Gemini API Error', `Status: ${response.status}\n\n${msg}`);
      return null;
    }

    const resJson = await response.json();
    const candidateText = resJson.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!candidateText) {
      console.error('[Gemini Layer 3] Empty response candidate from Gemini.');
      Alert.alert('Gemini Error', 'A resposta da API veio vazia ou foi bloqueada.');
      return null;
    }

    console.log('[Gemini Layer 3] Successfully received extraction JSON.');
    
    let cleanedText = candidateText.trim();
    if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/^```(json)?\n?/, '').replace(/\n?```$/, '');
    }
    
    const extraction = JSON.parse(cleanedText) as GeminiExtraction;

    // Use our local scoring algorithm to classify and score the product based on extracted details
    const scoredProduct = analyzeProduct(
      `ai_${Date.now().toString().slice(-6)}`, // generate an AI barcode id
      extraction.name,
      extraction.brand,
      extraction.ingredients,
      extraction.nutrition
    );

    // Override generic tips & studies with Gemini's high-quality tailored ones!
    if (extraction.tips && extraction.tips.length > 0) {
      scoredProduct.tips = extraction.tips;
    }
    if (extraction.studies && extraction.studies.length > 0) {
      scoredProduct.studies = extraction.studies;
    }

    // Capture the isSupplement classification from Gemini as well
    scoredProduct.isSupplement = extraction.isSupplement;

    return scoredProduct;
  } catch (error: any) {
    console.error('[Gemini Layer 3] Error during Gemini analysis:', error);
    Alert.alert('Analysis Error', error.message || String(error));
    if (USE_MOCK_FALLBACK) {
      console.log('[Gemini Layer 3] API call failed. Using mock fallback...');
      return getMockScoredProduct();
    }
  }
  return null;
}

/**
 * Returns a high-fidelity mock product simulating a parsed supplement.
 * Used during local development and testing.
 */
function getMockScoredProduct(): ScoredProduct {
  const isSupplementMock = Math.random() > 0.4;
  
  if (isSupplementMock) {
    const scored = analyzeProduct(
      `ai_mock_${Math.floor(100000 + Math.random() * 900000)}`,
      'Whey Protein 100% Pure',
      'Max Titanium',
      'Proteína concentrada do soro do leite (WPC), aromatizante, edulcorante sucralose e espessante goma xantana. NÃO CONTÉM GLÚTEN. CONTÉM LACTOSE.',
      {
        energyCal: 395,
        carbs: 12,
        sugars: 5.2,
        proteins: 78,
        fats: 6.4,
        saturatedFats: 3.2,
        sodium: 180,
        fiber: 0
      }
    );
    
    // Add custom premium tips
    scored.isSupplement = true;
    scored.tips = [
      'Excelente perfil proteico (78% de pureza) com baixo carboidrato, ideal para hipertrofia.',
      'Contém lactose e adoçante sucralose. Se tiver sensibilidade intestinal, prefira versões isoladas.',
      'Tome no pós-treino ou ao acordar para otimizar a síntese proteica diária.'
    ];
    scored.studies = [
      {
        title: 'Effect of whey protein supplementation on lean body mass in athletic populations',
        journal: 'Sports Medicine',
        year: '2019',
        url: 'https://pubmed.ncbi.nlm.nih.gov/29462923/'
      },
      {
        title: 'Lactose intolerance and supplement safety in competitive sports',
        journal: 'Nutrition Reviews',
        year: '2021',
        url: 'https://pubmed.ncbi.nlm.nih.gov/30676442/'
      }
    ];
    return scored;
  } else {
    // Healthy organic food mock
    const scored = analyzeProduct(
      `ai_mock_${Math.floor(100000 + Math.random() * 900000)}`,
      'Iogurte Natural Integral Sem Açúcar',
      'Nestlé',
      'Leite integral pasteurizado, fermento lácteo (Streptococcus thermophilus e Lactobacillus bulgaricus). CONTÉM LEITE E LACTOSE.',
      {
        energyCal: 65,
        carbs: 4.8,
        sugars: 4.8, // Natural sugars from lactose
        proteins: 3.4,
        fats: 3.5,
        saturatedFats: 2.1,
        sodium: 52,
        fiber: 0
      }
    );
    
    scored.isSupplement = false;
    scored.tips = [
      'Produto 100% natural, sem aditivos industriais ou conservantes (NOVA 1). Excelente escolha!',
      'Perfeito para compor o café da manhã. Adicione sementes (chia, linhaça) para aumentar o teor de fibras.',
      'Excelente fonte de cálcio e probióticos naturais benéficos para a microbiota intestinal.'
    ];
    scored.studies = [
      {
        title: 'Impact of fermented dairy intake on gut microbiome diversity',
        journal: 'The American Journal of Clinical Nutrition',
        year: '2020',
        url: 'https://pubmed.ncbi.nlm.nih.gov/31899474/'
      },
      {
        title: 'Dairy consumption and cardiovascular health: a long-term cohort study',
        journal: 'European Heart Journal',
        year: '2022',
        url: 'https://pubmed.ncbi.nlm.nih.gov/33948625/'
      }
    ];
    return scored;
  }
}
