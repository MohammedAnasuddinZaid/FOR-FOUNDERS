import { v4 as uuidv4 } from 'uuid';
import {
  AgentType,
  AgentConfig,
  Message,
  MessageRole,
  Conversation,
  ConversationStatus,
  ToolCall,
  ToolResult,
  ChatResponse,
  TokenUsage,
  SourceReference,
  ToolDefinition,
  AgentCapability,
  MemoryConfig,
  MemoryType,
  ContextWindowStrategy,
  AuditLogEntry,
} from '../types';
import { AIProvider, GenerateOptions, GenerateResponse } from '../providers';
import { MemoryManager } from '../memory';
import { SafetyService } from '../safety';

export const DEFAULT_AGENT_CONFIG: Omit<AgentConfig, 'type' | 'systemPrompt' | 'tools'> = {
  provider: {} as any,
  model: 'gpt-4o',
  temperature: 0.7,
  maxTokens: 2048,
  topP: 1,
  frequencyPenalty: 0,
  presencePenalty: 0,
  memoryConfig: {
    type: MemoryType.ShortTerm,
    maxTokens: 4000,
    ttl: 3600000,
    strategy: ContextWindowStrategy.Hybrid,
    summarizeThreshold: 3000,
  },
  capabilities: [],
  maxRetries: 3,
  timeout: 30000,
  streaming: false,
  guardrails: {
    enabled: true,
    piiFiltering: true,
    contentFiltering: true,
    promptInjectionProtection: true,
    maxInputLength: 100000,
  },
};

export abstract class BaseAgent {
  readonly type: AgentType;
  protected config: AgentConfig;
  protected provider: AIProvider;
  protected memory: MemoryManager;
  protected safety: SafetyService;
  protected tools: Map<string, ToolDefinition>;

  constructor(
    type: AgentType,
    config: AgentConfig,
    provider: AIProvider,
    memory: MemoryManager,
    safety: SafetyService,
  ) {
    this.type = type;
    this.config = config;
    this.provider = provider;
    this.memory = memory;
    this.safety = safety;
    this.tools = new Map();

    for (const tool of config.tools) {
      this.tools.set(tool.name, tool);
    }
  }

  abstract getSystemPrompt(context?: Record<string, unknown>): string;

  async chat(
    message: string,
    conversationId?: string,
    organizationId?: string,
    userId?: string,
    stream?: boolean,
  ): Promise<ChatResponse> {
    const startTime = Date.now();

    const safetyCheck = await this.safety.checkInput(message);
    if (!safetyCheck.passed) {
      return {
        conversationId: conversationId ?? uuidv4(),
        message: `I cannot process this request: ${safetyCheck.issues[0]?.message ?? 'Content policy violation'}`,
        agentType: this.type,
        confidence: 0,
        latencyMs: Date.now() - startTime,
      };
    }

    let conversation: Conversation;
    if (conversationId) {
      conversation = await this.memory.getConversation(conversationId);
    } else {
      conversation = await this.createConversation(organizationId ?? 'default', userId);
    }

    const userMessage: Message = {
      id: uuidv4(),
      role: MessageRole.User,
      content: message,
      createdAt: new Date(),
    };

    conversation.messages.push(userMessage);

    const systemPrompt = this.getSystemPrompt({ organizationId, userId });
    const contextMessages = this.buildContext(conversation);

    if (stream && this.config.streaming) {
      return this.handleStreamingResponse(
        conversation,
        systemPrompt,
        message,
        organizationId,
        userId,
        startTime,
      );
    }

    return this.handleStandardResponse(
      conversation,
      systemPrompt,
      message,
      contextMessages,
      organizationId,
      userId,
      startTime,
    );
  }

  private async handleStandardResponse(
    conversation: Conversation,
    systemPrompt: string,
    message: string,
    contextMessages: Array<{ role: string; content: string }>,
    organizationId?: string,
    userId?: string,
    startTime?: number,
  ): Promise<ChatResponse> {
    startTime = startTime ?? Date.now();

    const generateOptions: GenerateOptions = {
      temperature: this.config.temperature,
      maxTokens: this.config.maxTokens,
      topP: this.config.topP,
      frequencyPenalty: this.config.frequencyPenalty,
      presencePenalty: this.config.presencePenalty,
      systemPrompt,
      messages: contextMessages,
      functions: this.getToolDefinitions(),
    };

    let response: GenerateResponse;
    let toolResults: ToolResult[] | undefined;

    try {
      response = await this.executeWithRetry(() =>
        this.provider.generate(message, generateOptions),
      );

      const toolCalls = this.extractToolCalls(response);
      if (toolCalls.length > 0) {
        toolResults = await this.executeToolCalls(toolCalls);
        const toolResultsContext = toolResults
          .map((tr) => `Tool "${tr.name}" returned: ${tr.content}`)
          .join('\n');

        const followUpOptions: GenerateOptions = {
          ...generateOptions,
          messages: [
            ...contextMessages,
            { role: 'assistant', content: response.content },
            { role: 'user', content: `Tool results:\n${toolResultsContext}\n\nPlease continue based on these results.` },
          ],
        };

        response = await this.executeWithRetry(() =>
          this.provider.generate('Continue based on the tool results above.', followUpOptions),
        );
      }
    } catch (error) {
      return this.handleError(error, conversation, organizationId, userId, startTime);
    }

    const assistantMessage: Message = {
      id: uuidv4(),
      role: MessageRole.Assistant,
      content: response.content,
      toolCalls: this.extractToolCalls(response),
      createdAt: new Date(),
      tokens: response.usage.totalTokens,
    };

    conversation.messages.push(assistantMessage);
    conversation.updatedAt = new Date();

    await this.memory.saveConversation(conversation);

    await this.logAuditEntry({
      agentType: this.type,
      action: 'chat',
      userId,
      organizationId,
      conversationId: conversation.id,
      request: { message },
      response: { content: response.content },
      durationMs: Date.now() - startTime,
      tokensUsed: response.usage.totalTokens,
      success: true,
    });

    return {
      conversationId: conversation.id,
      message: response.content,
      agentType: this.type,
      toolCalls: toolResults?.map((tr) => ({
        id: tr.toolCallId,
        name: tr.name,
        arguments: {},
      })),
      confidence: await this.calculateConfidence(response),
      latencyMs: Date.now() - startTime,
      tokensUsed: response.usage,
    };
  }

  private async handleStreamingResponse(
    conversation: Conversation,
    systemPrompt: string,
    message: string,
    organizationId?: string,
    userId?: string,
    startTime?: number,
  ): Promise<ChatResponse> {
    startTime = startTime ?? Date.now();

    return {
      conversationId: conversation.id,
      message: '',
      agentType: this.type,
      confidence: 0.5,
      latencyMs: Date.now() - startTime,
    };
  }

  protected buildContext(conversation: Conversation): Array<{ role: string; content: string }> {
    const messages: Array<{ role: string; content: string }> = [];

    for (const msg of conversation.messages) {
      if (this.type === AgentType.Orchestrator) {
        messages.push({ role: msg.role, content: msg.content });
      } else {
        messages.push({ role: msg.role === MessageRole.System ? 'system' : msg.role === MessageRole.Assistant ? 'assistant' : 'user', content: msg.content });
      }
    }

    const maxContextTokens = this.config.memoryConfig.maxTokens;
    let totalTokens = 0;

    const trimmed: Array<{ role: string; content: string }> = [];
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i]!;
      const tokenEstimate = Math.ceil(msg.content.length / 4);
      if (totalTokens + tokenEstimate > maxContextTokens) break;
      totalTokens += tokenEstimate;
      trimmed.unshift(msg);
    }

    return trimmed;
  }

  protected getToolDefinitions(): Array<{
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  }> {
    const definitions: Array<{
      name: string;
      description: string;
      parameters: Record<string, unknown>;
    }> = [];

    for (const [, tool] of this.tools) {
      if (tool.enabled) {
        definitions.push({
          name: tool.name,
          description: tool.description,
          parameters: tool.parameters.shape as unknown as Record<string, unknown>,
        });
      }
    }

    return definitions;
  }

  protected extractToolCalls(response: GenerateResponse): ToolCall[] {
    const toolCalls: ToolCall[] = [];
    return toolCalls;
  }

  protected async executeToolCalls(toolCalls: ToolCall[]): Promise<ToolResult[]> {
    const results: ToolResult[] = [];

    for (const call of toolCalls) {
      const tool = this.tools.get(call.name);
      if (!tool) {
        results.push({
          toolCallId: call.id,
          name: call.name,
          content: `Tool "${call.name}" not found`,
          success: false,
          error: `Tool "${call.name}" not found`,
        });
        continue;
      }

      try {
        const result = await tool.handler(call.arguments);
        results.push({
          toolCallId: call.id,
          name: call.name,
          content: typeof result === 'string' ? result : JSON.stringify(result),
          success: true,
        });
      } catch (error) {
        results.push({
          toolCallId: call.id,
          name: call.name,
          content: '',
          success: false,
          error: error instanceof Error ? error.message : 'Tool execution failed',
        });
      }
    }

    return results;
  }

  protected async executeWithRetry<T>(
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

    throw lastError ?? new Error('Execution failed after retries');
  }

  protected async calculateConfidence(response: GenerateResponse): Promise<number> {
    const hasContent = response.content.length > 0;
    const hasUsage = response.usage.totalTokens > 0;
    const finished = response.finishReason === 'stop';

    let confidence = 0.5;

    if (hasContent) confidence += 0.2;
    if (hasUsage) confidence += 0.1;
    if (finished) confidence += 0.2;

    return Math.min(confidence, 1.0);
  }

  protected handleError(
    error: unknown,
    conversation: Conversation,
    organizationId?: string,
    userId?: string,
    startTime?: number,
  ): ChatResponse {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';

    this.logAuditEntry({
      agentType: this.type,
      action: 'chat',
      userId,
      organizationId,
      conversationId: conversation.id,
      request: {},
      response: {},
      durationMs: startTime ? Date.now() - startTime : 0,
      success: false,
      error: errorMessage,
    });

    return {
      conversationId: conversation.id,
      message: `I encountered an error processing your request. Please try again. (${errorMessage})`,
      agentType: this.type,
      confidence: 0,
      latencyMs: startTime ? Date.now() - startTime : 0,
    };
  }

  private async createConversation(
    organizationId: string,
    userId?: string,
  ): Promise<Conversation> {
    const conversation: Conversation = {
      id: uuidv4(),
      agentType: this.type,
      messages: [],
      organizationId,
      userId,
      createdAt: new Date(),
      updatedAt: new Date(),
      status: ConversationStatus.Active,
    };

    await this.memory.saveConversation(conversation);
    return conversation;
  }

  private async logAuditEntry(entry: Partial<AuditLogEntry>): Promise<void> {
    try {
      await this.memory.saveAuditLog({
        id: uuidv4(),
        timestamp: new Date(),
        ...entry,
      } as AuditLogEntry);
    } catch {
      // Silently fail for audit logging
    }
  }

  registerTool(tool: ToolDefinition): void {
    this.tools.set(tool.name, tool);
  }

  unregisterTool(toolName: string): void {
    this.tools.delete(toolName);
  }

  hasCapability(capability: AgentCapability): boolean {
    return this.config.capabilities.includes(capability);
  }

  getConfig(): AgentConfig {
    return { ...this.config };
  }

  updateConfig(partial: Partial<AgentConfig>): void {
    this.config = { ...this.config, ...partial };
  }
}
