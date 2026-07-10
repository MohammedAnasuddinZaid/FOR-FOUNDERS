import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { AIProviderType, ModelCapability, ProviderHealthCheck } from '../types';
import { BaseProvider, GenerateOptions, GenerateResponse, StreamChunk } from './index';

export class GoogleProvider extends BaseProvider {
  readonly type = AIProviderType.Gemini;
  readonly model: string;
  readonly capabilities = new Set<ModelCapability>([
    ModelCapability.Chat,
    ModelCapability.Embedding,
    ModelCapability.Streaming,
    ModelCapability.Vision,
    ModelCapability.CodeGeneration,
  ]);

  private client: GoogleGenerativeAI;
  private genModel: GenerativeModel;
  private embeddingModel: string;

  constructor(
    apiKey: string,
    model = 'gemini-1.5-pro',
    embeddingModel = 'text-embedding-004',
  ) {
    super();
    this.model = model;
    this.embeddingModel = embeddingModel;
    this.client = new GoogleGenerativeAI(apiKey);
    this.genModel = this.client.getGenerativeModel({ model });
  }

  override async generate(prompt: string, options?: GenerateOptions): Promise<GenerateResponse> {
    const opts = this.validateOptions(options);

    const parts: Array<{ text: string }> = [];

    if (opts.systemPrompt) {
      parts.push({ text: opts.systemPrompt + '\n\n' });
    }

    parts.push({ text: prompt });

    const result = await this.genModel.generateContent({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: opts.temperature,
        maxOutputTokens: opts.maxTokens,
        topP: opts.topP,
        stopSequences: opts.stop,
      },
    });

    const response = result.response;

    return {
      content: response.text(),
      finishReason: this.mapFinishReason(response.candidates?.[0]?.finishReason),
      usage: {
        promptTokens: response.usageMetadata?.promptTokenCount ?? 0,
        completionTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
        totalTokens: response.usageMetadata?.totalTokenCount ?? 0,
      },
      metadata: {
        model: this.model,
        finishReason: response.candidates?.[0]?.finishReason,
      },
    };
  }

  override async *generateStream(prompt: string, options?: GenerateOptions): AsyncIterable<StreamChunk> {
    const opts = this.validateOptions(options);

    const parts: Array<{ text: string }> = [];

    if (opts.systemPrompt) {
      parts.push({ text: opts.systemPrompt + '\n\n' });
    }

    parts.push({ text: prompt });

    const result = await this.genModel.generateContentStream({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: opts.temperature,
        maxOutputTokens: opts.maxTokens,
        topP: opts.topP,
        stopSequences: opts.stop,
      },
    });

    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) {
        yield { content: text };
      }
    }
  }

  override async embed(text: string): Promise<number[]> {
    const model = this.client.getGenerativeModel({ model: this.embeddingModel });
    const result = await model.embedContent(text);
    return result.embedding.values;
  }

  override async embedBatch(texts: string[]): Promise<number[][]> {
    const model = this.client.getGenerativeModel({ model: this.embeddingModel });
    const results: number[][] = [];

    for (const text of texts) {
      const result = await model.embedContent(text);
      results.push(result.embedding.values);
    }

    return results;
  }

  override async checkHealth(): Promise<ProviderHealthCheck> {
    const start = Date.now();
    try {
      const result = await this.genModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: 'ping' }] }],
        generationConfig: { maxOutputTokens: 1 },
      });

      return {
        ok: true,
        latencyMs: Date.now() - start,
        model: this.model,
      };
    } catch (error) {
      return {
        ok: false,
        latencyMs: Date.now() - start,
        model: this.model,
        error: error instanceof Error ? error.message : 'Health check failed',
      };
    }
  }

  protected override getRateCard(model: string): { inputPer1K: number; outputPer1K: number } {
    const rates: Record<string, { inputPer1K: number; outputPer1K: number }> = {
      'gemini-1.5-pro': { inputPer1K: 0.0035, outputPer1K: 0.0105 },
      'gemini-1.5-flash': { inputPer1K: 0.00035, outputPer1K: 0.00105 },
      'gemini-1.0-pro': { inputPer1K: 0.001, outputPer1K: 0.003 },
    };

    return rates[model] ?? { inputPer1K: 0.0035, outputPer1K: 0.0105 };
  }

  private mapFinishReason(reason: unknown): string {
    const mapping: Record<string, string> = {
      STOP: 'stop',
      MAX_TOKENS: 'length',
      SAFETY: 'safety',
      RECITATION: 'recitation',
      OTHER: 'other',
    };

    if (typeof reason === 'string') {
      return mapping[reason] ?? reason;
    }

    return 'unknown';
  }
}

export class GoogleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GoogleError';
  }
}
