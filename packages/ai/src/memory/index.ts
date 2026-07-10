import { v4 as uuidv4 } from 'uuid';
import {
  Conversation,
  ConversationMemory,
  OrganizationMemory,
  Message,
  MessageRole,
  ContextWindowStrategy,
  KnowledgeBaseEntry,
  PatternEntry,
  OrganizationAnalytics,
  AgentType,
  AuditLogEntry,
  MemoryConfig,
  MemoryType,
} from '../types';

export class MemoryManager {
  private conversations: Map<string, Conversation> = new Map();
  private memories: Map<string, ConversationMemory> = new Map();
  private organizationMemories: Map<string, OrganizationMemory> = new Map();
  private auditLogs: AuditLogEntry[] = [];
  private maxAuditLogSize: number;

  constructor(maxAuditLogSize = 10000) {
    this.maxAuditLogSize = maxAuditLogSize;
  }

  async saveConversation(conversation: Conversation): Promise<void> {
    this.conversations.set(conversation.id, conversation);

    const memory = this.buildConversationMemory(conversation);
    this.memories.set(conversation.id, memory);

    const orgMemory = this.organizationMemories.get(conversation.organizationId);
    if (orgMemory) {
      orgMemory.analytics.totalConversations++;
    }
  }

  async getConversation(conversationId: string): Promise<Conversation> {
    const conversation = this.conversations.get(conversationId);
    if (!conversation) {
      throw new MemoryError(`Conversation "${conversationId}" not found`);
    }
    return conversation;
  }

  async deleteConversation(conversationId: string): Promise<void> {
    this.conversations.delete(conversationId);
    this.memories.delete(conversationId);
  }

  async getConversationMemory(conversationId: string): Promise<ConversationMemory | null> {
    return this.memories.get(conversationId) ?? null;
  }

  async updateConversationMemory(
    conversationId: string,
    updates: Partial<ConversationMemory>,
  ): Promise<ConversationMemory> {
    const existing = this.memories.get(conversationId);
    if (!existing) {
      throw new MemoryError(`Conversation memory "${conversationId}" not found`);
    }

    const updated: ConversationMemory = {
      ...existing,
      ...updates,
      metadata: { ...existing.metadata, ...updates.metadata },
    };

    this.memories.set(conversationId, updated);
    return updated;
  }

  async getOrganizationMemory(organizationId: string): Promise<OrganizationMemory> {
    let memory = this.organizationMemories.get(organizationId);
    if (!memory) {
      memory = this.createOrganizationMemory(organizationId);
      this.organizationMemories.set(organizationId, memory);
    }
    return memory;
  }

  async saveOrganizationMemory(memory: OrganizationMemory): Promise<void> {
    this.organizationMemories.set(memory.organizationId, memory);
  }

  async addKnowledgeEntry(
    organizationId: string,
    entry: Omit<KnowledgeBaseEntry, 'id' | 'lastAccessed'>,
  ): Promise<KnowledgeBaseEntry> {
    const memory = await this.getOrganizationMemory(organizationId);
    const newEntry: KnowledgeBaseEntry = {
      id: uuidv4(),
      ...entry,
      lastAccessed: new Date(),
    };

    memory.knowledgeBase.push(newEntry);
    return newEntry;
  }

  async getKnowledgeEntry(
    organizationId: string,
    key: string,
  ): Promise<KnowledgeBaseEntry | undefined> {
    const memory = await this.getOrganizationMemory(organizationId);
    const entry = memory.knowledgeBase.find((e) => e.key === key);

    if (entry) {
      entry.lastAccessed = new Date();
    }

    return entry;
  }

  async recordPattern(
    organizationId: string,
    pattern: string,
    context: Record<string, unknown>,
  ): Promise<void> {
    const memory = await this.getOrganizationMemory(organizationId);
    const existing = memory.patterns.find((p) => p.pattern === pattern);

    if (existing) {
      existing.frequency++;
      existing.lastObserved = new Date();
      existing.context = { ...existing.context, ...context };
    } else {
      memory.patterns.push({
        id: uuidv4(),
        pattern,
        frequency: 1,
        context,
        lastObserved: new Date(),
      });
    }
  }

  async saveAuditLog(entry: AuditLogEntry): Promise<void> {
    this.auditLogs.push(entry);

    if (this.auditLogs.length > this.maxAuditLogSize) {
      this.auditLogs = this.auditLogs.slice(-this.maxAuditLogSize);
    }
  }

  async getAuditLogs(
    filter?: {
      organizationId?: string;
      agentType?: AgentType;
      userId?: string;
      startDate?: Date;
      endDate?: Date;
      limit?: number;
    },
  ): Promise<AuditLogEntry[]> {
    let logs = [...this.auditLogs];

    if (filter?.organizationId) {
      logs = logs.filter((l) => l.organizationId === filter.organizationId);
    }
    if (filter?.agentType) {
      logs = logs.filter((l) => l.agentType === filter.agentType);
    }
    if (filter?.userId) {
      logs = logs.filter((l) => l.userId === filter.userId);
    }
    if (filter?.startDate) {
      logs = logs.filter((l) => l.timestamp >= (filter.startDate as Date));
    }
    if (filter?.endDate) {
      logs = logs.filter((l) => l.timestamp <= (filter.endDate as Date));
    }

    logs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    if (filter?.limit) {
      logs = logs.slice(0, filter.limit);
    }

    return logs;
  }

  async optimizeContextWindow(
    conversationId: string,
    strategy: ContextWindowStrategy,
  ): Promise<Message[]> {
    const conversation = await this.getConversation(conversationId);
    const maxTokens = 4000;
    let estimatedTokens = 0;

    switch (strategy) {
      case ContextWindowStrategy.SlidingWindow:
        return this.slidingWindowOptimization(conversation.messages, maxTokens);
      case ContextWindowStrategy.Summarizing:
        return this.summarizingOptimization(conversation);
      case ContextWindowStrategy.Hybrid:
        return this.hybridOptimization(conversation, maxTokens);
      default:
        return conversation.messages;
    }
  }

  async clearOrganizationData(organizationId: string): Promise<void> {
    this.organizationMemories.delete(organizationId);

    for (const [id, conversation] of this.conversations) {
      if (conversation.organizationId === organizationId) {
        this.conversations.delete(id);
        this.memories.delete(id);
      }
    }
  }

  getStats(): {
    totalConversations: number;
    totalMemories: number;
    totalOrganizations: number;
    totalAuditLogs: number;
  } {
    return {
      totalConversations: this.conversations.size,
      totalMemories: this.memories.size,
      totalOrganizations: this.organizationMemories.size,
      totalAuditLogs: this.auditLogs.length,
    };
  }

  private buildConversationMemory(conversation: Conversation): ConversationMemory {
    return {
      conversationId: conversation.id,
      messages: conversation.messages,
      contextWindow: {
        currentSize: conversation.messages.length,
        maxSize: 100,
        strategy: ContextWindowStrategy.Hybrid,
      },
      metadata: conversation.metadata ?? {},
      expiresAt: new Date(Date.now() + 3600000),
    };
  }

  private createOrganizationMemory(organizationId: string): OrganizationMemory {
    return {
      organizationId,
      knowledgeBase: [],
      patterns: [],
      preferences: {},
      analytics: {
        totalConversations: 0,
        totalTokensUsed: 0,
        averageConfidence: 0,
        topQueries: [],
        agentUsage: Object.values(AgentType).reduce(
          (acc, type) => {
            acc[type as AgentType] = 0;
            return acc;
          },
          {} as Record<AgentType, number>,
        ),
      },
    };
  }

  private slidingWindowOptimization(
    messages: Message[],
    maxTokens: number,
  ): Message[] {
    const optimized: Message[] = [];
    let tokenCount = 0;

    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i]!;
      const tokens = msg.tokens ?? Math.ceil(msg.content.length / 4);

      if (tokenCount + tokens > maxTokens) break;

      optimized.unshift(msg);
      tokenCount += tokens;
    }

    return optimized;
  }

  private summarizingOptimization(conversation: Conversation): Message[] {
    const recentMessages = this.slidingWindowOptimization(
      conversation.messages,
      2000,
    );

    const olderMessages = conversation.messages.slice(
      0,
      conversation.messages.length - recentMessages.length,
    );

    const summary = olderMessages.length > 0
      ? `[Previous conversation context: ${olderMessages.length} messages omitted]`
      : undefined;

    if (summary) {
      recentMessages.unshift({
        id: uuidv4(),
        role: MessageRole.System,
        content: summary,
        createdAt: new Date(),
      });
    }

    return recentMessages;
  }

  private hybridOptimization(
    conversation: Conversation,
    maxTokens: number,
  ): Message[] {
    const systemMessages = conversation.messages.filter(
      (m) => m.role === MessageRole.System,
    );

    const nonSystemMessages = conversation.messages.filter(
      (m) => m.role !== MessageRole.System,
    );

    const recentMessages = this.slidingWindowOptimization(
      nonSystemMessages,
      maxTokens - systemMessages.reduce((sum, m) => sum + (m.tokens ?? Math.ceil(m.content.length / 4)), 0),
    );

    return [...systemMessages, ...recentMessages];
  }
}

export class MemoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MemoryError';
  }
}
