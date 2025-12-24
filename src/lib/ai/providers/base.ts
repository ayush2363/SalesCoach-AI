/**
 * Base AI Provider Interface
 *
 * This interface defines the contract that all AI providers must implement.
 * It allows for easy switching between different AI providers (OpenAI, Gemini, etc.)
 * without changing the application logic.
 */

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface CompletionOptions {
  temperature?: number;
  maxTokens?: number;
  model?: string;
}

export interface JSONCompletionOptions extends CompletionOptions {
  // JSON mode specific options
}

export interface AIProviderConfig {
  apiKey: string;
  defaultModel?: string;
  baseUrl?: string;
}

/**
 * Abstract base class for AI providers.
 * All AI provider implementations must extend this class.
 */
export abstract class BaseAIProvider {
  protected config: AIProviderConfig;
  protected defaultModel: string;

  constructor(config: AIProviderConfig) {
    this.config = config;
    this.defaultModel = config.defaultModel || this.getDefaultModelName();
  }

  /**
   * Get the default model name for this provider
   */
  abstract getDefaultModelName(): string;

  /**
   * Get the provider name (for logging and debugging)
   */
  abstract getProviderName(): string;

  /**
   * Generate a text completion
   */
  abstract complete(
    messages: ChatMessage[],
    options?: CompletionOptions
  ): Promise<string>;

  /**
   * Generate a completion that returns valid JSON
   */
  abstract completeJSON<T>(
    messages: ChatMessage[],
    options?: JSONCompletionOptions
  ): Promise<T>;

  /**
   * Check if the provider is properly configured
   */
  abstract isConfigured(): boolean;

  /**
   * Get available models for this provider
   */
  abstract getAvailableModels(): string[];
}

/**
 * Supported AI providers
 */
export type AIProviderType = 'openai' | 'gemini' | 'anthropic' | 'custom';

/**
 * Provider configuration for the factory
 */
export interface ProviderFactoryConfig {
  provider: AIProviderType;
  openai?: {
    apiKey: string;
    model?: string;
  };
  gemini?: {
    apiKey: string;
    model?: string;
  };
  anthropic?: {
    apiKey: string;
    model?: string;
  };
}
