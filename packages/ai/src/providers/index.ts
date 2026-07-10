import { AIProvider, AIProviderType, AIProviderConfig, ProviderHealthCheck, ModelCapability } from '../types';

export interface AIProvider {
  readonly type: AIProviderType;
  readonly model: string;
  readonly capabilities: Set<ModelCapability>;

  generate(prompt: string, options?: GenerateOptions): Promise<GenerateResponse>;
  generateStream(prompt: string, options?: GenerateOptions): AsyncIterable<StreamChunk>;
  embed(text: string): Promise<number[]>;
  embedBatch(texts: string[]): Promise<number[][]>;
  checkHealth(): Promise<ProviderHealthCheck>;
}

export interface GenerateOptions {
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  stop?: string[];
  systemPrompt?: string;
  messages?: Array<{ role: string; content: string }>;
  functions?: Array<{
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  }>;
  functionCall?: 'auto' | 'none' | { name: string };
}

export interface GenerateResponse {
  content: string;
  finishReason: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  metadata?: Record<string, unknown>;
}

export interface StreamChunk {
  content: string;
  finishReason?: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export abstract class BaseProvider implements AIProvider {
  abstract readonly type: AIProviderType;
  abstract readonly model: string;
  abstract readonly capabilities: Set<ModelCapability>;

  abstract generate(prompt: string, options?: GenerateOptions): Promise<GenerateResponse>;
  abstract generateStream(prompt: string, options?: GenerateOptions): AsyncIterable<StreamChunk>;
  abstract embed(text: string): Promise<number[]>;
  abstract embedBatch(texts: string[]): Promise<number[][]>;
  abstract checkHealth(): Promise<ProviderHealthCheck>;

  protected validateOptions(options?: GenerateOptions): GenerateOptions {
    return {
      temperature: options?.temperature ?? 0.7,
      maxTokens: options?.maxTokens ?? 2048,
      topP: options?.topP ?? 1,
      frequencyPenalty: options?.frequencyPenalty ?? 0,
      presencePenalty: options?.presencePenalty ?? 0,
      ...options,
    };
  }

  protected calculateCost(promptTokens: number, completionTokens: number, model: string): number {
    const rates = this.getRateCard(model);
    return (promptTokens * rates.inputPer1K / 1000) + (completionTokens * rates.outputPer1K / 1000);
  }

  protected abstract getRateCard(model: string): { inputPer1K: number; outputPer1K: number };
}

export class ProviderFactory {
  private static providers = new Map<string, AIProvider>();
  private static configs = new Map<string, AIProviderConfig>();

  static registerProvider(key: string, provider: AIProvider): void {
    this.providers.set(key, provider);
  }

  static getProvider(key: string): AIProvider {
    const provider = this.providers.get(key);
    if (!provider) {
      throw new ProviderNotFoundError(`AI provider "${key}" not found. Register it first via ProviderFactory.registerProvider().`);
    }
    return provider;
  }

  static getConfig(key: string): AIProviderConfig {
    const config = this.configs.get(key);
    if (!config) {
      throw new ProviderNotFoundError(`Configuration for AI provider "${key}" not found.`);
    }
    return config;
  }

  static registerConfig(key: string, config: AIProviderConfig): void {
    this.configs.set(key, config);
  }

  static getAllProviders(): AIProvider[] {
    return Array.from(this.providers.values());
  }

  static async checkAllHealth(): Promise<Record<string, ProviderHealthCheck>> {
    const results: Record<string, ProviderHealthCheck> = {};
    for (const [key, provider] of this.providers) {
      try {
        results[key] = await provider.checkHealth();
      } catch (error) {
        results[key] = {
          ok: false,
          latencyMs: 0,
          model: provider.model,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
    }
    return results;
  }

  static clear(): void {
    this.providers.clear();
    this.configs.clear();
  }
}

export class ProviderNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProviderNotFoundError';
  }
}

export { OpenAIProvider } from './openai.provider';
export { AnthropicProvider } from './anthropic.provider';
export { GoogleProvider } from './google.provider';
export { LocalProvider } from './local.provider';
