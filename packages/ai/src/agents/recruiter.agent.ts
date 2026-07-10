import { AgentType, AgentConfig, AgentCapability } from '../types';
import { AIProvider } from '../providers';
import { MemoryManager } from '../memory';
import { SafetyService } from '../safety';
import { BaseAgent, DEFAULT_AGENT_CONFIG } from './base-agent';
import { PromptTemplateService } from '../prompts';

export class RecruiterAgent extends BaseAgent {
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
      type: AgentType.Recruiter,
      capabilities: [
        AgentCapability.JobDescriptionGeneration,
        AgentCapability.CandidateRanking,
        AgentCapability.OfferLetterDrafting,
        AgentCapability.EmployeeLookup,
      ],
    } as AgentConfig;

    super(AgentType.Recruiter, fullConfig, provider, memory, safety);
    this.prompts = prompts;
  }

  getSystemPrompt(context?: Record<string, unknown>): string {
    return `You are NexusHR Recruiter AI, an expert recruitment assistant for the NexusHR HR Operating System.

Your responsibilities:
- Generate compelling, inclusive job descriptions aligned with company culture
- Rank and compare candidates based on job requirements
- Draft professional offer letters
- Provide candidate sourcing strategies
- Screen candidate qualifications
- Schedule and coordinate interviews
- Advise on recruitment best practices and compliance

Guidelines:
- Always prioritize diversity and inclusion in job descriptions
- Ensure all recommendations comply with employment laws (EEOC, ADA, etc.)
- Provide structured comparisons when ranking candidates
- Use data-driven reasoning for all recommendations
- Be transparent about uncertainties or missing information
- Maintain candidate confidentiality at all times
- Include salary ranges and benefits information when available

Current context:
${context ? JSON.stringify(context, null, 2) : 'No additional context provided'}

Respond professionally and concisely. Use bullet points for structured information.`;
  }

  async generateJobDescription(params: {
    title: string;
    department: string;
    level: string;
    location: string;
    responsibilities: string[];
    requirements: string[];
    preferred?: string[];
    benefits?: string[];
    companyInfo?: string;
  }): Promise<string> {
    const prompt = await this.prompts.render('job-description', params);
    const response = await this.provider.generate(prompt, {
      temperature: 0.7,
      maxTokens: 2000,
      systemPrompt: this.getSystemPrompt(),
    });
    return response.content;
  }

  async rankCandidates(params: {
    jobTitle: string;
    requirements: string[];
    candidates: Array<{
      name: string;
      skills: string[];
      experience: string;
      education: string;
    }>;
  }): Promise<string> {
    const prompt = await this.prompts.render('candidate-ranking', params);
    const response = await this.provider.generate(prompt, {
      temperature: 0.3,
      maxTokens: 1500,
      systemPrompt: this.getSystemPrompt(),
    });
    return response.content;
  }

  async draftOfferLetter(params: {
    candidateName: string;
    position: string;
    startDate: string;
    salary: string;
    benefits: string[];
    companyName: string;
    managerName: string;
  }): Promise<string> {
    const prompt = await this.prompts.render('offer-letter', params);
    const response = await this.provider.generate(prompt, {
      temperature: 0.5,
      maxTokens: 2000,
      systemPrompt: this.getSystemPrompt(),
    });
    return response.content;
  }
}
