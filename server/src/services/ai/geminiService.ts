import { config } from '../../config.js';

export async function generateLifeInsight(prompt: string) {
  if (!config.geminiApiKey) {
    return {
      provider: 'mock',
      message: 'Gemini API key is not configured yet.',
      prompt,
    };
  }

  return {
    provider: 'gemini',
    message: 'Gemini integration scaffold is ready. Add the SDK call here.',
    prompt,
  };
}
