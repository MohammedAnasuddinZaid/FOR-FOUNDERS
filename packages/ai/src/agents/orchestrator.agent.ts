import { v4 as uuidv4 } from 'uuid';
import {
  AgentType,
  AgentConfig,
  AgentCapability,
  ChatResponse,
  OrchestratorRequest,
  OrchestratorResponse,
  IntentAnalysis,
  AlternativeAgent,
  ExtractedEntity,
  EntityType,
  SentimentLabel,
} from '../types';
import { AIProvider } from '../providers';
import { MemoryManager } from '../memory';
import { SafetyService } from '../safety';
import { BaseAgent, DEFAULT_AGENT_CONFIG } from './base-agent';
import { RecruiterAgent } from './recruiter.agent';
import { ResumeAgent } from './resume.agent';
import { InterviewerAgent } from './interviewer.agent';
import { HRAssistantAgent } from './hr-assistant.agent';
import { PerformanceCoachAgent } from './performance.agent';
import { LearningCoachAgent } from './learning.agent';
import { AnalyticsExpertAgent } from './analytics.agent';

export class OrchestratorAgent extends BaseAgent {
  private agents: Map<AgentType, BaseAgent> = new Map();

  constructor(
    config: Partial<AgentConfig>,
    provider: AIProvider,
    memory: MemoryManager,
    safety: SafetyService,
    agents: {
      recruiter?: RecruiterAgent;
      resume?: ResumeAgent;
      interviewer?: InterviewerAgent;
      hrAssistant?: HRAssistantAgent;
      performance?: PerformanceCoachAgent;
      learning?: LearningCoachAgent;
      analytics?: AnalyticsExpertAgent;
    },
  ) {
    const fullConfig: AgentConfig = {
      ...DEFAULT_AGENT_CONFIG,
      ...config,
      type: AgentType.Orchestrator,
      capabilities: [
        AgentCapability.GeneralHRQA,
        AgentCapability.ComplianceCheck,
      ],
    } as AgentConfig;

    super(AgentType.Orchestrator, fullConfig, provider, memory, safety);

    if (agents.recruiter) this.agents.set(AgentType.Recruiter, agents.recruiter);
    if (agents.resume) this.agents.set(AgentType.Resume, agents.resume);
    if (agents.interviewer) this.agents.set(AgentType.Interviewer, agents.interviewer);
    if (agents.hrAssistant) this.agents.set(AgentType.HRAssistant, agents.hrAssistant);
    if (agents.performance) this.agents.set(AgentType.Performance, agents.performance);
    if (agents.learning) this.agents.set(AgentType.Learning, agents.learning);
    if (agents.analytics) this.agents.set(AgentType.Analytics, agents.analytics);
  }

  getSystemPrompt(context?: Record<string, unknown>): string {
    return `You are NexusHR Orchestrator, the intelligent routing layer of the NexusHR HR Operating System.

Your responsibilities:
- Analyze user requests to determine intent
- Route requests to the appropriate specialist AI agent
- Handle multi-step requests by coordinating multiple agents
- Provide unified responses that may combine insights from multiple agents
- Determine when to ask clarifying questions vs. route directly

Available Specialist Agents:
${Array.from(this.agents.entries()).map(([type, agent]) => {
  const capabilities = agent.getConfig().capabilities.join(', ');
  return `- ${type}: ${capabilities}`;
}).join('\n')}

Guidelines:
- Route to the most specific agent for the task
- Ask clarifying questions when intent is ambiguous
- For complex requests, break into steps and route to multiple agents
- Synthesize responses from multiple agents into a coherent answer
- Fall back to general HR knowledge when no specialist matches
- Always provide reasoning for agent routing decisions

Current context:
${context ? JSON.stringify(context, null, 2) : 'No additional context provided'}`;
  }

  async routeRequest(request: OrchestratorRequest): Promise<OrchestratorResponse> {
    const startTime = Date.now();

    const intent = await this.detectIntent(request.message);

    if (intent.confidence < 0.4) {
      return {
        agentType: AgentType.Orchestrator,
        response: this.buildClarificationResponse(intent),
        confidence: intent.confidence,
        reasoning: `Low confidence (${intent.confidence}) in intent detection. Asking for clarification.`,
        latencyMs: Date.now() - startTime,
      };
    }

    const targetAgent = this.agents.get(intent.suggestedAgent);

    if (!targetAgent) {
      const fallbackResponse = await this.provider.generate(request.message, {
        systemPrompt: this.getSystemPrompt({
          ...request.context,
          organizationId: request.organizationId,
        }),
        temperature: 0.5,
        maxTokens: 1000,
      });

      return {
        agentType: AgentType.Orchestrator,
        response: fallbackResponse.content,
        confidence: 0.5,
        reasoning: `No specialist agent available for "${intent.suggestedAgent}". Using fallback.`,
        latencyMs: Date.now() - startTime,
      };
    }

    const chatResponse = await targetAgent.chat(
      request.message,
      undefined,
      request.organizationId,
      request.userId,
      request.stream,
    );

    return {
      agentType: intent.suggestedAgent,
      response: chatResponse.message,
      confidence: chatResponse.confidence ?? intent.confidence,
      reasoning: `Routed to ${intent.suggestedAgent} agent based on intent analysis.`,
      alternativeAgents: this.getAlternativeAgents(intent),
      executionPlan: intent.confidence > 0.7 ? [{
        agentType: intent.suggestedAgent,
        action: 'process_request',
        params: { message: request.message },
        expectedOutcome: 'Complete response to user query',
      }] : undefined,
      latencyMs: Date.now() - startTime,
    };
  }

  async chat(
    message: string,
    conversationId?: string,
    organizationId?: string,
    userId?: string,
    stream?: boolean,
  ): Promise<ChatResponse> {
    const startTime = Date.now();

    const orchestratorResponse = await this.routeRequest({
      message,
      organizationId: organizationId ?? 'default',
      userId,
      stream,
    });

    return {
      conversationId: conversationId ?? uuidv4(),
      message: orchestratorResponse.response,
      agentType: orchestratorResponse.agentType,
      confidence: orchestratorResponse.confidence,
      latencyMs: Date.now() - startTime,
    };
  }

  private async detectIntent(message: string): Promise<IntentAnalysis> {
    const prompt = `Analyze the following HR-related request and determine the user's intent:

"${message}"

Classify this request into ONE of these categories:
- recruitment (hiring, job posts, candidates)
- resume (resume analysis, parsing, screening)
- interview (interview questions, feedback, scheduling)
- hr_assistance (policies, benefits, compliance, general HR)
- performance (reviews, feedback, goals, improvement)
- learning (training, development, skill building)
- analytics (reports, metrics, data analysis)
- other (general or unclear)

Respond in JSON format:
{
  "primaryIntent": "category_name",
  "confidence": 0.0-1.0,
  "requiredCapabilities": ["capability1", "capability2"],
  "suggestedAgent": "agent_type",
  "entities": [
    {"type": "entity_type", "value": "entity_value", "confidence": 0.0-1.0}
  ],
  "sentiment": {
    "score": -1.0-1.0,
    "label": "positive|negative|neutral|mixed",
    "aspects": []
  }
}`;

    const response = await this.provider.generate(prompt, {
      temperature: 0.2,
      maxTokens: 500,
      systemPrompt: 'You are an intent classification system. Respond only with valid JSON.',
    });

    try {
      return JSON.parse(response.content) as IntentAnalysis;
    } catch {
      return {
        primaryIntent: 'other',
        confidence: 0.3,
        requiredCapabilities: [],
        suggestedAgent: AgentType.HRAssistant,
        entities: [],
        sentiment: {
          score: 0,
          label: SentimentLabel.Neutral,
          aspects: [],
        },
      };
    }
  }

  private getAlternativeAgents(intent: IntentAnalysis): AlternativeAgent[] {
    const alternatives: AlternativeAgent[] = [];

    for (const [type, _agent] of this.agents) {
      if (type !== intent.suggestedAgent) {
        alternatives.push({
          agentType: type,
          confidence: 0.3,
          reason: `Alternative routing option for ${intent.primaryIntent}`,
        });
      }
    }

    return alternatives;
  }

  private buildClarificationResponse(intent: IntentAnalysis): string {
    return `I want to make sure I understand your request correctly. Could you provide more details about what you need help with?

Here are some areas I can assist with:
- **Recruitment & Hiring** - Job descriptions, candidate management, offers
- **Resume Analysis** - Parsing resumes, screening candidates
- **Interview Preparation** - Questions, feedback, interview guidance
- **HR Policies & Compliance** - Policy questions, benefits, procedures
- **Performance Management** - Reviews, feedback, goals, improvement plans
- **Learning & Development** - Training recommendations, skill development
- **Analytics & Reports** - HR metrics, workforce analysis, trends

What would you like help with?`;
  }

  registerAgent(type: AgentType, agent: BaseAgent): void {
    this.agents.set(type, agent);
  }

  unregisterAgent(type: AgentType): void {
    this.agents.delete(type);
  }

  getRegisteredAgents(): AgentType[] {
    return Array.from(this.agents.keys());
  }
}
