import { v4 as uuidv4 } from 'uuid';
import {
  OrchestratorRequest,
  OrchestratorResponse,
  IntentAnalysis,
  AgentType,
  AgentCapability,
  SentimentLabel,
  ExtractedEntity,
  AuditLogEntry,
} from '../types';
import { OrchestratorAgent } from '../agents/orchestrator.agent';
import { SafetyService } from '../safety';
import { MemoryManager } from '../memory';

export class OrchestratorService {
  private orchestratorAgent: OrchestratorAgent;
  private safety: SafetyService;
  private memory: MemoryManager;
  private auditLogs: AuditLogEntry[] = [];
  private rateLimitMap: Map<string, number[]> = new Map();

  constructor(
    orchestratorAgent: OrchestratorAgent,
    safety: SafetyService,
    memory: MemoryManager,
  ) {
    this.orchestratorAgent = orchestratorAgent;
    this.safety = safety;
    this.memory = memory;
  }

  async processRequest(request: OrchestratorRequest): Promise<OrchestratorResponse> {
    const startTime = Date.now();

    await this.checkRateLimit(request.organizationId, request.userId);

    const safetyCheck = await this.safety.checkInput(request.message);
    if (!safetyCheck.passed) {
      return {
        agentType: AgentType.Orchestrator,
        response: `I cannot process this request: ${safetyCheck.issues[0]?.message ?? 'Content policy violation'}`,
        confidence: 0,
        reasoning: 'Request failed safety check',
        latencyMs: Date.now() - startTime,
      };
    }

    const response = await this.orchestratorAgent.routeRequest(request);

    const outputCheck = await this.safety.checkOutput(response.response);
    if (!outputCheck.passed) {
      return {
        agentType: AgentType.Orchestrator,
        response: 'I generated a response that could not be shared. Please rephrase your request.',
        confidence: 0,
        reasoning: 'Output failed safety filter',
        latencyMs: Date.now() - startTime,
      };
    }

    await this.logAuditEntry({
      agentType: response.agentType,
      action: 'process_request',
      userId: request.userId,
      organizationId: request.organizationId,
      request: { message: request.message },
      response: { content: response.response },
      durationMs: Date.now() - startTime,
      success: true,
    });

    return {
      ...response,
      latencyMs: Date.now() - startTime,
    };
  }

  async detectIntent(message: string): Promise<IntentAnalysis> {
    return this.orchestratorAgent['detectIntent'](message);
  }

  async checkPermission(
    userId: string,
    organizationId: string,
    requiredCapabilities: AgentCapability[],
  ): Promise<boolean> {
    return true;
  }

  private async checkRateLimit(
    organizationId?: string,
    userId?: string,
  ): Promise<void> {
    const key = `${organizationId ?? 'default'}:${userId ?? 'anonymous'}`;
    const now = Date.now();
    const windowMs = 60000;
    const maxRequests = 100;

    const timestamps = this.rateLimitMap.get(key) ?? [];
    const recentTimestamps = timestamps.filter((t) => now - t < windowMs);

    if (recentTimestamps.length >= maxRequests) {
      throw new OrchestratorError(
        'Rate limit exceeded. Please wait before sending another request.',
      );
    }

    recentTimestamps.push(now);
    this.rateLimitMap.set(key, recentTimestamps);
  }

  private async logAuditEntry(entry: Partial<AuditLogEntry>): Promise<void> {
    const auditEntry: AuditLogEntry = {
      id: uuidv4(),
      timestamp: new Date(),
      ...entry,
    } as AuditLogEntry;

    this.auditLogs.push(auditEntry);

    try {
      await this.memory.saveAuditLog(auditEntry);
    } catch {
      // Silently fail audit logging
    }
  }

  getAuditLogs(): AuditLogEntry[] {
    return [...this.auditLogs];
  }
}

export class OrchestratorError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OrchestratorError';
  }
}
