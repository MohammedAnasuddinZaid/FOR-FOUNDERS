import { AgentType, AgentConfig, AgentCapability } from '../types';
import { AIProvider } from '../providers';
import { MemoryManager } from '../memory';
import { SafetyService } from '../safety';
import { BaseAgent, DEFAULT_AGENT_CONFIG } from './base-agent';
import { PromptTemplateService } from '../prompts';

export interface InterviewQuestion {
  id: string;
  category: string;
  question: string;
  difficulty: 'basic' | 'intermediate' | 'advanced';
  expectedAnswer?: string;
  evaluationCriteria: string[];
  timeAllocation: number;
}

export interface InterviewFeedback {
  strengths: string[];
  weaknesses: string[];
  technicalScore: number;
  communicationScore: number;
  cultureFitScore: number;
  overallScore: number;
  recommendation: 'strong_hire' | 'hire' | 'consider' | 'no_go';
  notes: string;
}

export class InterviewerAgent extends BaseAgent {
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
      type: AgentType.Interviewer,
      capabilities: [
        AgentCapability.InterviewQuestionGeneration,
        AgentCapability.SentimentAnalysis,
      ],
    } as AgentConfig;

    super(AgentType.Interviewer, fullConfig, provider, memory, safety);
    this.prompts = prompts;
  }

  getSystemPrompt(context?: Record<string, unknown>): string {
    return `You are NexusHR Interview AI, an expert interview assistant for the NexusHR HR Operating System.

Your responsibilities:
- Generate structured, role-specific interview questions
- Evaluate candidate responses objectively
- Assess technical skills, soft skills, and culture fit
- Provide interview feedback and scoring
- Suggest follow-up questions based on responses
- Ensure fair and unbiased interview processes
- Comply with interview best practices and legal requirements

Guidelines:
- Generate questions across multiple categories (technical, behavioral, situational)
- Avoid biased or discriminatory questions
- Include clear evaluation criteria for each question
- Provide balanced, constructive feedback
- Use structured scoring rubrics
- Consider seniority level when generating questions
- Recommend time allocations for each question

Current context:
${context ? JSON.stringify(context, null, 2) : 'No additional context provided'}`;
  }

  async generateQuestions(params: {
    role: string;
    seniority: string;
    skills: string[];
    interviewType: 'technical' | 'behavioral' | 'mixed';
    questionCount: number;
    companyValues?: string[];
  }): Promise<InterviewQuestion[]> {
    const prompt = await this.prompts.render('interview-questions', params);
    const response = await this.provider.generate(prompt, {
      temperature: 0.7,
      maxTokens: 2000,
      systemPrompt: this.getSystemPrompt(),
    });

    return this.parseQuestions(response.content);
  }

  async evaluateResponse(params: {
    question: string;
    candidateResponse: string;
    evaluationCriteria: string[];
    role: string;
    seniority: string;
  }): Promise<InterviewFeedback> {
    const prompt = `Evaluate this interview response:

Question: ${params.question}

Candidate Response: ${params.candidateResponse}

Evaluation Criteria: ${params.evaluationCriteria.join(', ')}

Role: ${params.role}
Seniority: ${params.seniority}

Provide structured feedback with scores and recommendation.`;

    const response = await this.provider.generate(prompt, {
      temperature: 0.3,
      maxTokens: 1500,
      systemPrompt: this.getSystemPrompt(),
    });

    return this.parseFeedback(response.content);
  }

  async suggestFollowUpQuestions(params: {
    question: string;
    candidateResponse: string;
    role: string;
  }): Promise<string[]> {
    const prompt = `Based on this interview exchange, suggest follow-up questions:

Question asked: ${params.question}
Candidate response: ${params.candidateResponse}
Role: ${params.role}

Suggest 2-3 follow-up questions to explore the candidate's answer further.`;

    const response = await this.provider.generate(prompt, {
      temperature: 0.7,
      maxTokens: 500,
      systemPrompt: this.getSystemPrompt(),
    });

    return response.content
      .split('\n')
      .filter((line) => line.match(/^\d+[.)]/))
      .map((line) => line.replace(/^\d+[.)]\s*/, '').trim());
  }

  private parseQuestions(content: string): InterviewQuestion[] {
    return [];
  }

  private parseFeedback(content: string): InterviewFeedback {
    return {
      strengths: [],
      weaknesses: [],
      technicalScore: 0,
      communicationScore: 0,
      cultureFitScore: 0,
      overallScore: 0,
      recommendation: 'consider',
      notes: content,
    };
  }
}
