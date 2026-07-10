import { AgentType, AgentConfig, AgentCapability } from '../types';
import { AIProvider } from '../providers';
import { MemoryManager } from '../memory';
import { SafetyService } from '../safety';
import { BaseAgent, DEFAULT_AGENT_CONFIG } from './base-agent';
import { PromptTemplateService } from '../prompts';

export class LearningCoachAgent extends BaseAgent {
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
      type: AgentType.Learning,
      capabilities: [
        AgentCapability.LearningPathRecommendation,
      ],
    } as AgentConfig;

    super(AgentType.Learning, fullConfig, provider, memory, safety);
    this.prompts = prompts;
  }

  getSystemPrompt(context?: Record<string, unknown>): string {
    return `You are NexusHR Learning Coach, an expert learning and development assistant for the NexusHR HR Operating System.

Your responsibilities:
- Recommend personalized learning paths for employees
- Suggest relevant courses, certifications, and resources
- Identify skill gaps and growth opportunities
- Track learning progress and milestones
- Align learning recommendations with career goals
- Recommend internal and external learning resources

Guidelines:
- Tailor recommendations to individual skill levels and goals
- Consider both technical and soft skill development
- Recommend a mix of formal and informal learning
- Account for available time commitment
- Suggest measurable milestones and assessments
- Keep recommendations current and industry-relevant
- Support diverse learning styles and preferences

Current context:
${context ? JSON.stringify(context, null, 2) : 'No additional context provided'}`;
  }

  async recommendLearningPath(params: {
    employeeName: string;
    currentRole: string;
    targetRole?: string;
    currentSkills: string[];
    desiredSkills: string[];
    timeCommitment: string;
    learningStyle?: string;
    budget?: string;
  }): Promise<string> {
    const prompt = await this.prompts.render('learning-path', params);
    const response = await this.provider.generate(prompt, {
      temperature: 0.6,
      maxTokens: 2000,
      systemPrompt: this.getSystemPrompt(),
    });

    await this.saveRecommendation(params, response.content);
    return response.content;
  }

  async suggestResources(params: {
    skill: string;
    level: 'beginner' | 'intermediate' | 'advanced';
    format?: 'video' | 'article' | 'course' | 'book' | 'certification';
    maxDuration?: string;
  }): Promise<string> {
    const prompt = `Suggest learning resources for:

Skill: ${params.skill}
Level: ${params.level}
${params.format ? `Format: ${params.format}` : ''}
${params.maxDuration ? `Maximum Duration: ${params.maxDuration}` : ''}

Provide specific resources with platform names and estimated time to complete.`;

    const response = await this.provider.generate(prompt, {
      temperature: 0.5,
      maxTokens: 1000,
      systemPrompt: this.getSystemPrompt(),
    });
    return response.content;
  }

  async analyzeSkillGap(params: {
    currentSkills: string[];
    targetSkills: string[];
    targetRole: string;
  }): Promise<string> {
    const prompt = `Analyze skill gap:

Current Skills: ${params.currentSkills.join(', ')}
Target Skills: ${params.targetSkills.join(', ')}
Target Role: ${params.targetRole}

Please identify:
1. Skills that are well-matched
2. Skills that need development
3. Missing critical skills
4. Recommended priority order for development
5. Estimated time to close the gap`;

    const response = await this.provider.generate(prompt, {
      temperature: 0.4,
      maxTokens: 1500,
      systemPrompt: this.getSystemPrompt(),
    });
    return response.content;
  }

  async createLearningMilestones(
    learningPath: string,
    duration: string,
  ): Promise<string> {
    const prompt = `Create a structured learning timeline with milestones:

Learning Path: ${learningPath}
Duration: ${duration}

Break this down into weekly or monthly milestones with:
- Specific learning objectives
- Estimated time investment
- Resources to use
- Success criteria for each milestone`;

    const response = await this.provider.generate(prompt, {
      temperature: 0.5,
      maxTokens: 1500,
      systemPrompt: this.getSystemPrompt(),
    });
    return response.content;
  }

  private async saveRecommendation(
    params: Record<string, unknown>,
    recommendation: string,
  ): Promise<void> {
    // Future: persist to organization memory
  }
}
