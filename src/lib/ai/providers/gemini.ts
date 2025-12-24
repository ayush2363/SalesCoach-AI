/**
 * Google Gemini Provider Implementation
 *
 * Implements the BaseAIProvider interface for Google's Gemini models.
 */

import { GoogleGenerativeAI, GenerativeModel, Content, Part } from '@google/generative-ai';
import {
  BaseAIProvider,
  ChatMessage,
  CompletionOptions,
  JSONCompletionOptions,
  AIProviderConfig,
} from './base';

export class GeminiProvider extends BaseAIProvider {
  private client: GoogleGenerativeAI;

  constructor(config: AIProviderConfig) {
    super(config);
    this.client = new GoogleGenerativeAI(config.apiKey);
  }

  getDefaultModelName(): string {
    return 'gemini-2.5-flash';
  }

  getProviderName(): string {
    return 'Google Gemini';
  }

  isConfigured(): boolean {
    return !!this.config.apiKey;
  }

  getAvailableModels(): string[] {
    return [
      'gemini-2.5-pro',
      'gemini-2.5-flash',
    ];
  }

  private getModel(modelName?: string): GenerativeModel {
    return this.client.getGenerativeModel({
      model: modelName || this.defaultModel,
    });
  }

  private formatMessagesForGemini(messages: ChatMessage[]): {
    systemInstruction?: Content;
    history: Content[];
    currentMessage: string;
  } {
    let systemInstruction: Content | undefined;
    const history: Content[] = [];
    let currentMessage = '';

    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];

      if (msg.role === 'system') {
        // Gemini requires systemInstruction as a Content object
        systemInstruction = {
          role: 'user',
          parts: [{ text: msg.content }],
        };
      } else if (i === messages.length - 1 && msg.role === 'user') {
        // Last user message is the current prompt
        currentMessage = msg.content;
      } else {
        // Add to history
        history.push({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }],
        });
      }
    }

    return { systemInstruction, history, currentMessage };
  }

  async complete(
    messages: ChatMessage[],
    options?: CompletionOptions
  ): Promise<string> {
    const model = this.getModel(options?.model);
    const { systemInstruction, history, currentMessage } = this.formatMessagesForGemini(messages);

    const chat = model.startChat({
      history,
      systemInstruction,
      generationConfig: {
        temperature: options?.temperature ?? 0.3,
        maxOutputTokens: options?.maxTokens,
      },
    });

    const result = await chat.sendMessage(currentMessage);
    const response = result.response;
    const text = response.text();

    if (!text) {
      throw new Error('No content in Gemini response');
    }

    return text;
  }

  async completeJSON<T>(
    messages: ChatMessage[],
    options?: JSONCompletionOptions
  ): Promise<T> {
    const model = this.getModel(options?.model);
    const { systemInstruction, history, currentMessage } = this.formatMessagesForGemini(messages);

    // Add JSON instruction to the system prompt
    let jsonSystemInstruction: Content | undefined;
    if (systemInstruction) {
      const originalText = (systemInstruction.parts[0] as Part & { text: string }).text;
      jsonSystemInstruction = {
        role: 'user',
        parts: [{ text: `${originalText}\n\nIMPORTANT: You must respond with valid JSON only. No markdown, no code blocks, just pure JSON.` }],
      };
    } else {
      jsonSystemInstruction = {
        role: 'user',
        parts: [{ text: 'You must respond with valid JSON only. No markdown, no code blocks, just pure JSON.' }],
      };
    }

    const chat = model.startChat({
      history,
      systemInstruction: jsonSystemInstruction,
      generationConfig: {
        temperature: options?.temperature ?? 0.3,
        maxOutputTokens: options?.maxTokens,
        responseMimeType: 'application/json',
      },
    });

    const result = await chat.sendMessage(currentMessage);
    const response = result.response;
    let text = response.text();

    if (!text) {
      throw new Error('No content in Gemini response');
    }

    // Clean up potential markdown code blocks
    text = text.trim();
    if (text.startsWith('```json')) {
      text = text.slice(7);
    } else if (text.startsWith('```')) {
      text = text.slice(3);
    }
    if (text.endsWith('```')) {
      text = text.slice(0, -3);
    }
    text = text.trim();

    try {
      return JSON.parse(text) as T;
    } catch (error) {
      // Try to repair truncated JSON
      const repairedText = this.tryRepairJSON(text);
      if (repairedText) {
        try {
          return JSON.parse(repairedText) as T;
        } catch {
          // Fall through to error
        }
      }

      // Truncate error message for readability
      const preview = text.length > 500 ? text.substring(0, 500) + '...[truncated]' : text;
      throw new Error(`Failed to parse Gemini JSON response (possibly truncated). Preview: ${preview}`);
    }
  }

  /**
   * Attempt to repair truncated JSON by closing open brackets/braces
   */
  private tryRepairJSON(text: string): string | null {
    try {
      // Count open brackets and braces
      let openBraces = 0;
      let openBrackets = 0;
      let inString = false;
      let escapeNext = false;

      for (const char of text) {
        if (escapeNext) {
          escapeNext = false;
          continue;
        }
        if (char === '\\') {
          escapeNext = true;
          continue;
        }
        if (char === '"') {
          inString = !inString;
          continue;
        }
        if (inString) continue;

        if (char === '{') openBraces++;
        if (char === '}') openBraces--;
        if (char === '[') openBrackets++;
        if (char === ']') openBrackets--;
      }

      // If we're in the middle of a string, close it
      let repaired = text;
      if (inString) {
        repaired += '"';
      }

      // Remove any trailing incomplete property
      repaired = repaired.replace(/,\s*"[^"]*$/, '');
      repaired = repaired.replace(/,\s*$/, '');

      // Close any open brackets and braces
      while (openBrackets > 0) {
        repaired += ']';
        openBrackets--;
      }
      while (openBraces > 0) {
        repaired += '}';
        openBraces--;
      }

      // Validate it's parseable
      JSON.parse(repaired);
      console.log('[Gemini] Successfully repaired truncated JSON');
      return repaired;
    } catch {
      return null;
    }
  }
}

/**
 * Create Gemini provider from environment variables
 */
export function createGeminiProvider(): GeminiProvider | null {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return null;
  }

  return new GeminiProvider({
    apiKey,
    defaultModel: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
  });
}
