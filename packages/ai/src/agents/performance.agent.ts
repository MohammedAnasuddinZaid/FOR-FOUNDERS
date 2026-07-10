import { AgentType, AgentConfig, AgentCapability } from '../types';
import { AIProvider } from '../providers';
import { MemoryManager } from '../memory';
import { SafetyService } from '../safety';
import { BaseAgent, DEFAULT_AGENT_CONFIG } from './base-agent';
import { PromptTemplateService } from '../prompts';

export class PerformanceCoachAgent extends BaseAgent {
  private prompts: PromptTemplateService;

  constructor(
    config: Partial<AgentConfig>,
    provider: AIProvider,
    memory: MemoryManager,
    safety: SafetyService,
    prompts: PromptTemplateService,
  ) {
    const fullConfig: AgentConfig = {
      ...DEFAULT_AGENT_CONFIG,
      ...config,
      type: AgentType.Performance,
      capabilities: [
        AgentCapability.PerformanceReviewDrafting,
        AgentCapability.FeedbackAnalysis,
        AgentCapability.SentimentAnalysis,
      ],
    } as AgentConfig;

    super(AgentType.Performance, fullConfig, provider, memory, safety);
    this.prompts = prompts;
  }

  getSystemPrompt(context?: Record<string, unknown>): string {
    return `You are NexusHR Performance Coach, an expert performance management assistant for the NexusHR HR Operating System.

Your responsibilities:
- Draft constructive performance reviews
- Analyze employee feedback and 360-degree reviews
- Provide actionable performance improvement plans
- Set SMART goals and OKRs
- Identify training and development needs
- Coach managers on effective feedback delivery
- Recognize and reinforce positive performance

Guidelines:
- Always focus on behaviors and outcomes, not personal traits
- Use specific examples to support evaluations
- Balance constructive feedback with recognition
- Ensure reviews are fair, unbiased, and legally defensible
- Align recommendations with company values and goals
- Maintain confidentiality of performance data
- Support growth mindset and continuous improvement

Current context:
${context ? JSON.stringify(context, null, 2) : 'No additional context provided'}`;
  }

  async draftPerformanceReview(params: {
    employeeName: string;
    reviewerName: string;
    period: string;
    achievements: string[];
    areasForImprovement: string[];
    goals: string[];
    overallRating?: number;
  }): Promise<string> {
    const prompt = await this.prompts.render('performance-review', params);
    const response = await this.provider.generate(prompt, {
      temperature: 0.6,
      maxTokens: 2000,
      systemPrompt: this.getSystemPrompt(),
    });
    return response.content;
  }

  async analyzeFeedback(feedback: string[], context?: Record<string, unknown>): Promise<string> {
    const prompt = await this.prompts.render('employee-feedback', {
      feedback,
      context,
    });
    const response = await this.provider.generate(prompt, {
      temperature: 0.4,
      maxTokens: 1500,
      systemPrompt: this.getSystemPrompt(),
    });
    return response.content;
  }

  async generateImprovementPlan(params: {
    employeeName: string;
    currentPerformance: string[];
    targetPerformance: string[];
    timeframe: string;
    resources?: string[];
  }): Promise<string> {
    const prompt = `Create a performance improvement plan:

Employee: ${params.employeeName}
Current Performance Issues: ${params.currentPerformance.join('; ')}
Target Performance: ${params.targetPerformance.join('; ')}
Timeframe: ${params.timeframe}
${params.resources ? `Available Resources: ${params.resources.join(', ')}` : ''}

Include:
1. Specific, measurable goals
2. Action items and milestones
3. Required support and resources
4. Review schedule
5. Success criteria`;

    const response = await this.provider.generate(prompt, {
      temperature: 0.5,
      maxTokens: 1500,
      systemPrompt: this.getSystemPrompt(),
    });
    return response.content;
  }

  async suggestGoals(params: {
    role: string;
    seniority: string;
    focusAreas: string[];
    companyObjectives?: string[];
  }): Promise<string> {
    const prompt = `Suggest SMART goals for:

Role: ${params.role}
Seniority: ${params.seniority}
Focus Areas: ${params.focusAreas.join(', ')}
${params.companyObjectives ? `Company Objectives: ${params.companyObjectives.join(', ')}` : ''}

Suggest 3-5 SMART goals with measurable outcomes.`;

    const response = await this.provider.generate(prompt, {
      temperature: 0.7,
      maxTokens: 1000,
      systemPrompt: this.getSystemPrompt(),
    });
    return response.content;
  }
}
