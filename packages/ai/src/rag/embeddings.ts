import { AIProvider } from '../providers';
import { Embedding } from '../types';

export interface EmbeddingConfig {
  model: string;
  dimensions: number;
  batchSize: number;
  maxRetries: number;
}

export const DEFAULT_EMBEDDING_CONFIG: EmbeddingConfig = {
  model: 'text-embedding-3-small',
  dimensions: 1536,
  batchSize: 100,
  maxRetries: 3,
};

export class EmbeddingService {
  private provider: AIProvider | null = null;
  private providers: Map<string, AIProvider> = new Map();
  private config: EmbeddingConfig;

  constructor(config?: Partial<EmbeddingConfig>) {
    this.config = { ...DEFAULT_EMBEDDING_CONFIG, ...config };
  }

  setProvider(provider: AIProvider): void {
    this.provider = provider;
  }

  registerProvider(name: string, provider: AIProvider): void {
    this.providers.set(name, provider);
  }

  async embed(text: string): Promise<Embedding> {
    const provider = this.getProvider();
    const vector = await this.executeWithRetry(() => provider.embed(text));

    return {
      vector,
      model: this.config.model,
      dimensions: this.config.dimensions,
    };
  }

  async embedBatch(texts: string[]): Promise<Embedding[]> {
    const provider = this.getProvider();
    const embeddings: Embedding[] = [];

    for (let i = 0; i < texts.length; i += this.config.batchSize) {
      const batch = texts.slice(i, i + this.config.batchSize);
      const vectors = await this.executeWithRetry(() => provider.embedBatch(batch));

      for (const vector of vectors) {
        embeddings.push({
          vector,
          model: this.config.model,
          dimensions: this.config.dimensions,
        });
      }
    }

    return embeddings;
  }

  async embedTexts(texts: string[]): Promise<number[][]> {
    const embeddings = await this.embedBatch(texts);
    return embeddings.map((e) => e.vector);
  }

  getConfig(): EmbeddingConfig {
    return { ...this.config };
  }

  updateConfig(config: Partial<EmbeddingConfig>): void {
    this.config = { ...this.config, ...config };
  }

  private getProvider(): AIProvider {
    if (this.provider) return this.provider;

    const firstProvider = this.providers.values().next().value;
    if (firstProvider) return firstProvider;

    throw new EmbeddingError(
      'No embedding provider configured. Use setProvider() or registerProvider().',
    );
  }

  private async executeWithRetry<T>(
    fn: () => Promise<T>,
    retries = this.config.maxRetries,
  ): Promise<T> {
    let lastError: Error | undefined;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        if (attempt < retries) {
          const delay = Math.min(1000 * Math.pow(2, attempt), 10000);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError ?? new Error('Embedding generation failed after retries');
  }
}

export class EmbeddingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EmbeddingError';
  }
}
