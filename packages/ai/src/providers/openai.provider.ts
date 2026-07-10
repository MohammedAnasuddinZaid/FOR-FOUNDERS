import OpenAI from 'openai';
import { AIProviderType, ModelCapability, ProviderHealthCheck } from '../types';
import { BaseProvider, GenerateOptions, GenerateResponse, StreamChunk } from './index';

export class OpenAIProvider extends BaseProvider {
  readonly type = AIProviderType.OpenAI;
  readonly model: string;
  readonly capabilities = new Set<ModelCapability>([
    ModelCapability.Chat,
    ModelCapability.Embedding,
    ModelCapability.FunctionCalling,
    ModelCapability.Vision,
    ModelCapability.Streaming,
    ModelCapability.CodeGeneration,
  ]);

  private client: OpenAI;
  private embeddingModel: string;

  constructor(
    apiKey: string,
    model = 'gpt-4o',
    embeddingModel = 'text-embedding-3-small',
    baseUrl?: string,
    organization?: string,
  ) {
    super();
    this.model = model;
    this.embeddingModel = embeddingModel;
    this.client = new OpenAI({
      apiKey,
      baseURL: baseUrl,
      organization,
      maxRetries: 3,
      timeout: 60000,
    });
  }

  override async generate(prompt: string, options?: GenerateOptions): Promise<GenerateResponse> {
    const opts = this.validateOptions(options);

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

    if (opts.systemPrompt) {
      messages.push({ role: 'system', content: opts.systemPrompt });
    }

    if (opts.messages) {
      for (const msg of opts.messages) {
        messages.push({ role: msg.role as OpenAI.Chat.ChatCompletionMessageParam['role'], content: msg.content });
      }
    }

    messages.push({ role: 'user', content: prompt });

    const tools = opts.functions?.map((fn) => ({
      type: 'function' as const,
      function: {
        name: fn.name,
        description: fn.description,
        parameters: fn.parameters,
      },
    }));

    const response = await this.client.chat.completions.create({
      model: this.model,
      messages,
      temperature: opts.temperature,
      max_tokens: opts.maxTokens,
      top_p: opts.topP,
      frequency_penalty: opts.frequencyPenalty,
      presence_penalty: opts.presencePenalty,
      stop: opts.stop,
      tools,
      tool_choice: opts.functionCall === 'auto'
        ? 'auto'
        : opts.functionCall === 'none'
          ? 'none'
          : opts.functionCall
            ? { type: 'function', function: { name: opts.functionCall.name } }
            : undefined,
    });

    const choice = response.choices[0];
    if (!choice) {
      throw new OpenAIError('No response choices returned from OpenAI');
    }

    return {
      content: choice.message.content ?? '',
      finishReason: choice.finish_reason ?? 'stop',
      usage: {
        promptTokens: response.usage?.prompt_tokens ?? 0,
        completionTokens: response.usage?.completion_tokens ?? 0,
        totalTokens: response.usage?.total_tokens ?? 0,
      },
      metadata: {
        model: response.model,
        id: response.id,
        created: response.created,
      },
    };
  }

  override async *generateStream(prompt: string, options?: GenerateOptions): AsyncIterable<StreamChunk> {
    const opts = this.validateOptions(options);

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

    if (opts.systemPrompt) {
      messages.push({ role: 'system', content: opts.systemPrompt });
    }

    if (opts.messages) {
      for (const msg of opts.messages) {
        messages.push({ role: msg.role as OpenAI.Chat.ChatCompletionMessageParam['role'], content: msg.content });
      }
    }

    messages.push({ role: 'user', content: prompt });

    const stream = await this.client.chat.completions.create({
      model: this.model,
      messages,
      temperature: opts.temperature,
      max_tokens: opts.maxTokens,
      top_p: opts.topP,
      frequency_penalty: opts.frequencyPenalty,
      presence_penalty: opts.presencePenalty,
      stop: opts.stop,
      stream: true,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta;
      if (delta?.content) {
        yield {
          content: delta.content,
          finishReason: chunk.choices[0]?.finish_reason ?? undefined,
        };
      }
    }
  }

  override async embed(text: string): Promise<number[]> {
    const response = await this.client.embeddings.create({
      model: this.embeddingModel,
      input: text,
    });

    return response.data[0]?.embedding ?? [];
  }

  override async embedBatch(texts: string[]): Promise<number[][]> {
    const BATCH_SIZE = 100;
    const batches: number[][] = [];

    for (let i = 0; i < texts.length; i += BATCH_SIZE) {
      const batch = texts.slice(i, i + BATCH_SIZE);
      const response = await this.client.embeddings.create({
        model: this.embeddingModel,
        input: batch,
      });

      const embeddings = response.data.map((d) => d.embedding);
      batches.push(...embeddings);
    }

    return batches;
  }

  override async checkHealth(): Promise<ProviderHealthCheck> {
    const start = Date.now();
    try {
      const response = await this.client.chat.completions.create({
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
      'gpt-4o': { inputPer1K: 0.005, outputPer1K: 0.015 },
      'gpt-4o-mini': { inputPer1K: 0.0015, outputPer1K: 0.006 },
      'gpt-4-turbo': { inputPer1K: 0.01, outputPer1K: 0.03 },
      'gpt-4': { inputPer1K: 0.03, outputPer1K: 0.06 },
      'gpt-3.5-turbo': { inputPer1K: 0.0015, outputPer1K: 0.002 },
    };

    return rates[model] ?? { inputPer1K: 0.01, outputPer1K: 0.03 };
  }
}

export class OpenAIError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OpenAIError';
  }
}
