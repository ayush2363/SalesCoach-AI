/**
 * AI Provider Factory
 *
 * Creates and manages AI providers based on configuration.
 * Supports automatic provider selection and fallback.
 */

import { BaseAIProvider, AIProviderType } from './base';
import { OpenAIProvider, createOpenAIProvider } from './openai';
import { GeminiProvider, createGeminiProvider } from './gemini';

export * from './base';
export { OpenAIProvider } from './openai';
export { GeminiProvider } from './gemini';

/**
 * Singleton instance for the default provider
 */
let defaultProvider: BaseAIProvider | null = null;

/**
 * Get the configured AI provider type from environment
 */
export function getConfiguredProviderType(): AIProviderType {
  const provider = process.env.AI_PROVIDER?.toLowerCase();

  switch (provider) {
    case 'openai':
      return 'openai';
    case 'gemini':
    case 'google':
      return 'gemini';
    case 'anthropic':
      return 'anthropic';
    default:
      // Auto-detect based on available API keys
      if (process.env.OPENAI_API_KEY) return 'openai';
      if (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY) return 'gemini';
      return 'openai'; // Default fallback
  }
}

/**
 * Create a provider instance based on type
 */
export function createProvider(type: AIProviderType): BaseAIProvider {
  switch (type) {
    case 'openai': {
      const provider = createOpenAIProvider();
      if (!provider) {
        throw new Error('OpenAI API key not configured. Set OPENAI_API_KEY in environment.');
      }
      return provider;
    }

    case 'gemini': {
      const provider = createGeminiProvider();
      if (!provider) {
        throw new Error('Gemini API key not configured. Set GEMINI_API_KEY or GOOGLE_API_KEY in environment.');
      }
      return provider;
    }

    case 'anthropic':
      throw new Error('Anthropic provider not yet implemented. Use OpenAI or Gemini.');

    default:
      throw new Error(`Unknown AI provider type: ${type}`);
  }
}

/**
 * Get the default AI provider (singleton)
 * Auto-selects based on environment configuration
 */
export function getAIProvider(): BaseAIProvider {
  if (!defaultProvider) {
    const providerType = getConfiguredProviderType();
    defaultProvider = createProvider(providerType);
    console.log(`[AI] Initialized ${defaultProvider.getProviderName()} provider`);
  }
  return defaultProvider;
}

/**
 * Get a specific AI provider by type
 */
export function getProviderByType(type: AIProviderType): BaseAIProvider {
  return createProvider(type);
}

/**
 * Check if any AI provider is configured
 */
export function isAIConfigured(): boolean {
  return !!(
    process.env.OPENAI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY
  );
}

/**
 * Get list of available (configured) providers
 */
export function getAvailableProviders(): AIProviderType[] {
  const available: AIProviderType[] = [];

  if (process.env.OPENAI_API_KEY) {
    available.push('openai');
  }
  if (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY) {
    available.push('gemini');
  }

  return available;
}

/**
 * Reset the default provider (useful for testing)
 */
export function resetDefaultProvider(): void {
  defaultProvider = null;
}
