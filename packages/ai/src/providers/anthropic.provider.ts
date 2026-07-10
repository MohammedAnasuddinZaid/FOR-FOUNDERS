import Anthropic from '@anthropic-ai/sdk';
import { AIProviderType, ModelCapability, ProviderHealthCheck } from '../types';
import { BaseProvider, GenerateOptions, GenerateResponse, StreamChunk } from './index';

export class AnthropicProvider extends BaseProvider {
  readonly type = AIProviderType.Claude;
  readonly model: string;
  readonly capabilities = new Set<ModelCapability>([
    ModelCapability.Chat,
    ModelCapability.FunctionCalling,
    ModelCapability.Vision,
    ModelCapability.Streaming,
    ModelCapability.CodeGeneration,
  ]);

  private client: Anthropic;

  constructor(
    apiKey: string,
    model = 'claude-3-5-sonnet-20241022',
    baseUrl?: string,
  ) {
    super();
    this.model = model;
    this.client = new Anthropic({
      apiKey,
      baseURL: baseUrl,
      maxRetries: 3,
      timeout: 60000,
    });
  }

  override async generate(prompt: string, options?: GenerateOptions): Promise<GenerateResponse> {
    const opts = this.validateOptions(options);

    const systemPrompt = opts.systemPrompt;

    const messages: Anthropic.MessageParam[] = [];

    if (opts.messages) {
      for (const msg of opts.messages) {
        messages.push({
          role: msg.role === 'assistant' ? 'assistant' : 'user',
          content: msg.content,
        });
      }
    }

    messages.push({ role: 'user', content: prompt });

    const response = await this.client.messages.create({
      model: this.model,
      messages,
      system: systemPrompt ? [{ type: 'text', text: systemPrompt }] : undefined,
      max_tokens: opts.maxTokens ?? 2048,
      temperature: opts.temperature,
      top_p: opts.topP,
      stop_sequences: opts.stop,
    });

    const content = response.content
      .filter((block) => block.type === 'text')
      .map((block) => (block as Anthropic.TextBlock).text)
      .join('\n');

    return {
      content,
      finishReason: response.stop_reason ?? 'end_turn',
      usage: {
        promptTokens: response.usage?.input_tokens ?? 0,
        completionTokens: response.usage?.output_tokens ?? 0,
        totalTokens: (response.usage?.input_tokens ?? 0) + (response.usage?.output_tokens ?? 0),
      },
      metadata: {
        model: response.model,
        id: response.id,
        stopReason: response.stop_reason,
      },
    };
  }

  override async *generateStream(prompt: string, options?: GenerateOptions): AsyncIterable<StreamChunk> {
    const opts = this.validateOptions(options);

    const systemPrompt = opts.systemPrompt;

    const messages: Anthropic.MessageParam[] = [];

    if (opts.messages) {
      for (const msg of opts.messages) {
        messages.push({
          role: msg.role === 'assistant' ? 'assistant' : 'user',
          content: msg.content,
        });
      }
    }

    messages.push({ role: 'user', content: prompt });

    const stream = await this.client.messages.create({
      model: this.model,
      messages,
      system: systemPrompt ? [{ type: 'text', text: systemPrompt }] : undefined,
      max_tokens: opts.maxTokens ?? 2048,
      temperature: opts.temperature,
      top_p: opts.topP,
      stop_sequences: opts.stop,
      stream: true,
    });

    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        yield {
          content: event.delta.text,
        };
      }
      if (event.type === 'message_delta') {
        yield {
          content: '',
          finishReason: event.delta.stop_reason ?? undefined,
          usage: event.usage
            ? {
                promptTokens: event.usage.input_tokens,
                completionTokens: event.usage.output_tokens,
                totalTokens: event.usage.input_tokens + event.usage.output_tokens,
              }
            : undefined,
        };
      }
    }
  }

  override async embed(_text: string): Promise<number[]> {
    throw new AnthropicError('Anthropic does not support embeddings directly. Use OpenAI or another embedding provider.');
  }

  override async embedBatch(_texts: string[]): Promise<number[][]> {
    throw new AnthropicError('Anthropic does not support embeddings directly. Use OpenAI or another embedding provider.');
  }

  override async checkHealth(): Promise<ProviderHealthCheck> {
    const start = Date.now();
    try {
      await this.client.messages.create({
        model: this.model,
        messages: [{ role: 'user', content: 'ping' }],
        max_tokens: 1,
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
      'claude-3-5-sonnet-20241022': { inputPer1K: 0.003, outputPer1K: 0.015 },
      'claude-3-opus-20240229': { inputPer1K: 0.015, outputPer1K: 0.075 },
      'claude-3-sonnet-20240229': { inputPer1K: 0.003, outputPer1K: 0.015 },
      'claude-3-haiku-20240307': { inputPer1K: 0.00025, outputPer1K: 0.00125 },
    };

    return rates[model] ?? { inputPer1K: 0.003, outputPer1K: 0.015 };
  }
}

export class AnthropicError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AnthropicError';
  }
}
