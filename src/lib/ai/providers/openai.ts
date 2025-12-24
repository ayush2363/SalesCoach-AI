/**
 * OpenAI Provider Implementation
 *
 * Implements the BaseAIProvider interface for OpenAI's GPT models.
 */

import OpenAI from 'openai';
import {
  BaseAIProvider,
  ChatMessage,
  CompletionOptions,
  JSONCompletionOptions,
  AIProviderConfig,
} from './base';

export class OpenAIProvider extends BaseAIProvider {
  private client: OpenAI;

  constructor(config: AIProviderConfig) {
    super(config);
    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseUrl,
    });
  }

  getDefaultModelName(): string {
    return 'gpt-4o';
  }

  getProviderName(): string {
    return 'OpenAI';
  }

  isConfigured(): boolean {
    return !!this.config.apiKey;
  }

  getAvailableModels(): string[] {
    return [
      'gpt-4o',
      'gpt-4o-mini',
      'gpt-4-turbo',
      'gpt-4',
      'gpt-3.5-turbo',
    ];
  }

  async complete(
    messages: ChatMessage[],
    options?: CompletionOptions
  ): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: options?.model || this.defaultModel,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      temperature: options?.temperature ?? 0.3,
      max_tokens: options?.maxTokens,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No content in OpenAI response');
    }

    return content;
  }

  async completeJSON<T>(
    messages: ChatMessage[],
    options?: JSONCompletionOptions
  ): Promise<T> {
    const response = await this.client.chat.completions.create({
      model: options?.model || this.defaultModel,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      temperature: options?.temperature ?? 0.3,
      max_tokens: options?.maxTokens,
      response_format: { type: 'json_object' },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No content in OpenAI response');
    }

    try {
      return JSON.parse(content) as T;
    } catch (error) {
      throw new Error(`Failed to parse OpenAI JSON response: ${content}`);
    }
  }
}

/**
 * Create OpenAI provider from environment variables
 */
export function createOpenAIProvider(): OpenAIProvider | null {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return null;
  }

  return new OpenAIProvider({
    apiKey,
    defaultModel: process.env.OPENAI_MODEL || 'gpt-4o',
  });
}
