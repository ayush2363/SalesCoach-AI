/**
 * AI Module - Main Entry Point
 *
 * This module provides a flexible, provider-agnostic AI integration layer.
 * It supports multiple AI providers (OpenAI, Gemini, etc.) with a single
 * AI call for comprehensive analysis.
 *
 * Usage:
 *   import { analyzeCall, getAIProvider } from '@/lib/ai';
 *
 * Configuration:
 *   Set AI_PROVIDER env variable to 'openai' or 'gemini'
 *   Set OPENAI_API_KEY for OpenAI
 *   Set GEMINI_API_KEY for Google Gemini
 */

// Main analysis function
export { analyzeCall } from './analyze';
export type { AnalysisResult, AnalysisOptions } from './analyze';

// Provider management
export {
  getAIProvider,
  isAIConfigured,
  getAvailableProviders,
  getConfiguredProviderType,
  createProvider,
  getProviderByType,
} from './providers';

// Provider types
export type {
  AIProviderType,
  AIProviderConfig,
  ChatMessage,
  CompletionOptions,
} from './providers';

// Base provider class (for custom implementations)
export { BaseAIProvider } from './providers';

// Graph utilities
export { runAnalysisWorkflow } from './graphs';
