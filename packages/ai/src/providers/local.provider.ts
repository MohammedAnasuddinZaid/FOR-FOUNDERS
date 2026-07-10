import { AIProviderType, ModelCapability, ProviderHealthCheck } from '../types';
import { BaseProvider, GenerateOptions, GenerateResponse, StreamChunk } from './index';

interface LocalModelConfig {
  model: string;
  baseUrl: string;
  capabilities: ModelCapability[];
}

export class LocalProvider extends BaseProvider {
  readonly type = AIProviderType.Local;
  readonly model: string;
  readonly capabilities: Set<ModelCapability>;

  private baseUrl: string;

  constructor(
    model = 'llama3.1',
    baseUrl = 'http://localhost:11434',
    capabilities?: ModelCapability[],
  ) {
    super();
    this.model = model;
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.capabilities = new Set(capabilities ?? [
      ModelCapability.Chat,
      ModelCapability.Streaming,
    ]);
  }

  override async generate(prompt: string, options?: GenerateOptions): Promise<GenerateResponse> {
    const opts = this.validateOptions(options);

    const systemPrompt = opts.systemPrompt;
    const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;

    const response = await fetch(`${this.baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.model,
        prompt: fullPrompt,
        stream: false,
        options: {
          temperature: opts.temperature,
          num_predict: opts.maxTokens,
          top_p: opts.topP,
          frequency_penalty: opts.frequencyPenalty,
          presence_penalty: opts.presencePenalty,
          stop: opts.stop,
        },
      }),
      signal: AbortSignal.timeout(opts.maxTokens ? opts.maxTokens * 50 : 60000),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new LocalProviderError(
        `Local LLM request failed (${response.status}): ${errorBody}`,
      );
    }

    const result = (await response.json()) as {
      response: string;
      done: boolean;
      context?: number[];
      total_duration?: number;
      prompt_eval_count?: number;
      eval_count?: number;
    };

    return {
      content: result.response,
      finishReason: result.done ? 'stop' : 'length',
      usage: {
        promptTokens: result.prompt_eval_count ?? 0,
        completionTokens: result.eval_count ?? 0,
        totalTokens: (result.prompt_eval_count ?? 0) + (result.eval_count ?? 0),
      },
      metadata: {
        totalDuration: result.total_duration,
        context: result.context,
      },
    };
  }

  override async *generateStream(prompt: string, options?: GenerateOptions): AsyncIterable<StreamChunk> {
    const opts = this.validateOptions(options);

    const systemPrompt = opts.systemPrompt;
    const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;

    const response = await fetch(`${this.baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.model,
        prompt: fullPrompt,
        stream: true,
        options: {
          temperature: opts.temperature,
          num_predict: opts.maxTokens,
          top_p: opts.topP,
          frequency_penalty: opts.frequencyPenalty,
          presence_penalty: opts.presencePenalty,
          stop: opts.stop,
        },
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new LocalProviderError(
        `Local LLM stream request failed (${response.status}): ${errorBody}`,
      );
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new LocalProviderError('Response body is not readable');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const chunk = JSON.parse(line) as {
              response?: string;
              done?: boolean;
              prompt_eval_count?: number;
              eval_count?: number;
            };

            if (chunk.response) {
              yield { content: chunk.response };
            }

            if (chunk.done) {
              yield {
                content: '',
                finishReason: 'stop',
                usage: {
                  promptTokens: chunk.prompt_eval_count ?? 0,
                  completionTokens: chunk.eval_count ?? 0,
                  totalTokens: (chunk.prompt_eval_count ?? 0) + (chunk.eval_count ?? 0),
                },
              };
            }
          } catch {
            // Skip malformed JSON lines
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  override async embed(text: string): Promise<number[]> {
    const response = await fetch(`${this.baseUrl}/api/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.model,
        prompt: text,
      }),
    });

    if (!response.ok) {
      throw new LocalProviderError(`Embedding request failed (${response.status})`);
    }

    const result = (await response.json()) as { embedding: number[] };
    return result.embedding;
  }

  override async embedBatch(texts: string[]): Promise<number[][]> {
    const results: number[][] = [];
    for (const text of texts) {
      const embedding = await this.embed(text);
      results.push(embedding);
    }
    return results;
  }

  override async checkHealth(): Promise<ProviderHealthCheck> {
    const start = Date.now();
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        signal: AbortSignal.timeout(5000),
      });

      if (!response.ok) {
        return {
          ok: false,
          latencyMs: Date.now() - start,
          model: this.model,
          error: `Server returned ${response.status}`,
        };
      }

      const data = (await response.json()) as { models?: Array<{ name: string }> };
      const modelAvailable = data.models?.some((m) => m.name.startsWith(this.model));

      return {
        ok: modelAvailable ?? false,
        latencyMs: Date.now() - start,
        model: this.model,
        error: modelAvailable ? undefined : `Model "${this.model}" not found in local registry`,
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

  protected override getRateCard(_model: string): { inputPer1K: number; outputPer1K: number } {
    return { inputPer1K: 0, outputPer1K: 0 };
  }

  updateConfig(config: Partial<LocalModelConfig>): void {
    if (config.model) {
      (this as { model: string }).model = config.model;
    }
    if (config.baseUrl) {
      this.baseUrl = config.baseUrl.replace(/\/+$/, '');
    }
    if (config.capabilities) {
      (this as { capabilities: Set<ModelCapability> }).capabilities = new Set(config.capabilities);
    }
  }
}

export class LocalProviderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LocalProviderError';
  }
}
