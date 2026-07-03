# Supli AI — Supplement Scanner: Technical Brief for Developer

**Date:** May 2026  
**Feature:** Barcode Scanner with AI-powered supplement analysis  
**Priority:** Post-MVP (after core app is validated)

---

## WHAT WE WANT TO BUILD

A barcode scanner inside the app that:
1. Scans any supplement barcode (sold in Brazil)
2. Identifies the product (name, brand, ingredients)
3. Uses AI to generate: VitaScore, benefits, who it's for, best timing, recommended dose, and compatibility with the user's personal protocol
4. Always displays a medical disclaimer at the bottom

---

## ARCHITECTURE OVERVIEW

```
User scans barcode (EAN/UPC)
        ↓
Step 1: Identify product
   → Call Bluesoft Cosmos API with EAN
   → Returns: product name, brand, image, category
        ↓
Step 2: Generate supplement intelligence
   → Call Anthropic Claude API with product data + user protocol
   → Returns: VitaScore, benefits, timing, dose, compatibility
        ↓
Step 3: Display result in app
   → Show structured card with all information
   → Always include medical disclaimer
```

---

## STEP 1 — PRODUCT IDENTIFICATION (Bluesoft Cosmos)

**API:** Bluesoft Cosmos  
**Website:** https://cosmos.bluesoft.com.br  
**Pricing:** ~R$300/month (Brazilian reais) — covers all requests needed  
**Purpose:** Identify any product sold in Brazil by its EAN barcode

### How to get API access
1. Go to https://cosmos.bluesoft.com.br
2. Create an account and subscribe to a plan
3. Get your API token from the dashboard

### API call
```javascript
const getProductByEAN = async (ean) => {
  const response = await fetch(`https://api.cosmos.bluesoft.com.br/gtins/${ean}`, {
    headers: {
      'X-Cosmos-Token': 'YOUR_BLUESOFT_TOKEN',
      'Content-Type': 'application/json'
    }
  });
  
  if (response.status === 404) {
    return null; // Product not found
  }
  
  const data = await response.json();
  return {
    name: data.description,
    brand: data.brand?.name,
    thumbnail: data.thumbnail,
    ingredients: data.ingredients || null,
    category: data.gtins?.[0]?.commercial_unit?.type_packaging
  };
};
```

### Expected response from Bluesoft
```json
{
  "description": "Magnésio Bisglicinato 400mg",
  "brand": { "name": "Vitafor" },
  "thumbnail": "https://...",
  "ingredients": "Magnésio Bisglicinato, Celulose Microcristalina...",
  "ncm": "21069090"
}
```

### If product is not found
Show a friendly message:
> *"We couldn't find this product in our database yet. Try scanning another supplement or search by name."*

---

## STEP 2 — AI SUPPLEMENT ANALYSIS (Claude API)

**API:** Anthropic Claude  
**Model:** `claude-sonnet-4-20250514`  
**Purpose:** Generate supplement intelligence from product data  
**Cost:** ~$0.01–0.02 USD per scan

### API call
```javascript
const analyzeSupplementWithAI = async (product, userProtocol) => {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': 'YOUR_ANTHROPIC_API_KEY',
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{
        role: 'user',
        content: `You are a functional medicine supplement analyst. Analyze this supplement and return ONLY a JSON object, no markdown, no explanation.

SUPPLEMENT DATA:
Name: ${product.name}
Brand: ${product.brand}
Ingredients: ${product.ingredients || 'Not available'}

USER PROTOCOL:
${userProtocol.map(s => `- ${s.name} (${s.dose}, ${s.timing})`).join('\n')}

Return this exact JSON structure:
{
  "vitaScore": <number 0-100>,
  "scoreReason": "<one sentence explaining the score>",
  "benefits": ["<benefit 1>", "<benefit 2>", "<benefit 3>"],
  "whoIsItFor": "<description of ideal user profile>",
  "bestTiming": "<best time to take this supplement>",
  "recommendedDose": "<recommended dose>",
  "protocolCompatibility": {
    "compatible": <true or false>,
    "reason": "<one sentence about compatibility with user protocol>",
    "interaction": "<any interaction with supplements in user protocol, or null>"
  },
  "qualitySignals": {
    "positive": ["<good thing about this product>"],
    "negative": ["<concern about this product, if any>"]
  }
}

VitaScore criteria:
- 90-100: Premium form, clinically studied, clean ingredients, no fillers
- 70-89: Good quality, effective form, minor concerns
- 50-69: Average quality, basic form, some fillers
- Below 50: Poor form (e.g. magnesium oxide), many fillers, low bioavailability

Always be accurate and evidence-based. Base your analysis on peer-reviewed research.`
      }]
    })
  });

  const data = await response.json();
  const text = data.content[0].text;
  
  try {
    return JSON.parse(text);
  } catch {
    // If JSON parsing fails, return a fallback
    return null;
  }
};
```

### Expected AI response
```json
{
  "vitaScore": 91,
  "scoreReason": "Bisglycinate chelate is the most bioavailable form of magnesium with minimal digestive side effects.",
  "benefits": [
    "Supports deep, restorative sleep",
    "Reduces muscle cramps and tension",
    "Helps regulate cortisol and stress response"
  ],
  "whoIsItFor": "Adults with sleep difficulties, high stress levels, or muscle fatigue. Especially beneficial for women over 35.",
  "bestTiming": "1 hour before bed, with water",
  "recommendedDose": "400mg elemental magnesium per day",
  "protocolCompatibility": {
    "compatible": true,
    "reason": "This product matches the Magnesium Glycinate already in your protocol.",
    "interaction": null
  },
  "qualitySignals": {
    "positive": ["Bisglycinate form — highest bioavailability", "Clean label — no unnecessary fillers"],
    "negative": []
  }
}
```

---

## STEP 3 — DISPLAY IN APP

### Result card structure
```
┌─────────────────────────────────┐
│  [Product Image]                │
│  Magnésio Bisglicinato 400mg    │
│  Vitafor                        │
│                                 │
│  VitaScore  ●●●●●●●●●○  91/100 │
│  "Bisglycinate — highest        │
│   bioavailability form"         │
│                                 │
│  ✓ Compatible with your protocol│
│                                 │
│  BENEFITS                       │
│  • Supports deep sleep          │
│  • Reduces muscle tension       │
│  • Regulates cortisol           │
│                                 │
│  BEST TIMING    Before bed      │
│  DOSE           400mg/day       │
│                                 │
│  WHO IS IT FOR                  │
│  Adults with sleep issues...    │
│                                 │
│  ─────────────────────────────  │
│  ⚕ This information is          │
│  educational only. Consult a    │
│  doctor before use.             │
└─────────────────────────────────┘
```

### Disclaimer — always show at the bottom
> *"This analysis is for educational purposes only and does not constitute medical advice. Consult a healthcare professional before starting any supplement."*

---

## BARCODE SCANNING (React Native)

Use the `expo-barcode-scanner` or `expo-camera` package:

```javascript
import { BarCodeScanner } from 'expo-barcode-scanner';

const ScannerScreen = () => {
  const [scanned, setScanned] = useState(false);

  const handleBarCodeScanned = async ({ type, data }) => {
    if (scanned) return;
    setScanned(true);
    
    // data = the EAN number (e.g. "7891234567890")
    const product = await getProductByEAN(data);
    
    if (!product) {
      // Show "product not found" screen
      return;
    }
    
    const analysis = await analyzeSupplementWithAI(product, userProtocol);
    // Navigate to result screen with analysis
    navigation.navigate('ScanResult', { product, analysis });
  };

  return (
    <BarCodeScanner
      onBarCodeScanned={handleBarCodeScanned}
      style={StyleSheet.absoluteFillObject}
    />
  );
};
```

---

## ERROR HANDLING

| Scenario | What to show |
|---|---|
| Product not found in Bluesoft | "Product not in our database yet" + option to search by name |
| Claude API error | "Analysis unavailable right now. Try again." |
| No internet connection | "No connection. Check your internet and try again." |
| Invalid barcode | "Please scan a supplement barcode" |
| Bluesoft quota exceeded | Fall back to Claude-only analysis using product name |

---

## ENVIRONMENT VARIABLES NEEDED

```
BLUESOFT_API_TOKEN=your_token_here
ANTHROPIC_API_KEY=your_key_here
```

**Important:** Never expose these keys in the frontend. Both API calls must go through your backend (Node.js/Express or Supabase Edge Functions) to keep keys secure.

---

## BACKEND PROXY (REQUIRED FOR SECURITY)

Create two backend endpoints:

```
POST /api/scanner/identify
Body: { ean: "7891234567890" }
Returns: { name, brand, thumbnail, ingredients }

POST /api/scanner/analyze  
Body: { product: {...}, userProtocol: [...] }
Returns: { vitaScore, benefits, timing, dose, compatibility, ... }
```

This way API keys are never exposed to the client.

---

## RATE LIMITING RECOMMENDATION

- Cache Bluesoft results by EAN in your database — if the same EAN is scanned again, return cached result (saves API costs)
- Cache Claude results by EAN + protocol hash — same product + same protocol = same result
- Set a daily scan limit per user if needed (e.g. 10 scans/day on free tier)

---

## SUMMARY

| What | How |
|---|---|
| Identify product | Bluesoft Cosmos API (Brazilian product database) |
| Generate intelligence | Anthropic Claude API (AI analysis) |
| Scan barcode | expo-barcode-scanner |
| Secure API calls | Backend proxy (never expose keys to client) |
| Cache results | Store by EAN in Supabase to reduce costs |
| Estimated cost | ~$0.01–0.02 USD per unique scan |

---

*Supli AI — Scanner Feature Brief*  
*Questions? Contact the product team before implementation.*
