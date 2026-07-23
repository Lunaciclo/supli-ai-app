/**
 * Vitascan Application Configuration
 * Place your API keys and global service settings here.
 */

// Insert your Google Gemini API Key below
export const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || '';

// Set this to true to use realistic mock data when no API key is set,
// which allows testing the entire 4-layer UI flow immediately!
export const USE_MOCK_FALLBACK = false;
