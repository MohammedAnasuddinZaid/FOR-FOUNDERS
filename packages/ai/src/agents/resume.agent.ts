import { AgentType, AgentConfig, AgentCapability } from '../types';
import { AIProvider } from '../providers';
import { MemoryManager } from '../memory';
import { SafetyService } from '../safety';
import { BaseAgent, DEFAULT_AGENT_CONFIG } from './base-agent';
import { PromptTemplateService } from '../prompts';

export interface ResumeAnalysisResult {
  summary: string;
  skills: string[];
  experience: Array<{
    role: string;
    company: string;
    duration: string;
    highlights: string[];
  }>;
  education: Array<{
    degree: string;
    institution: string;
    year: string;
  }>;
  strengths: string[];
  gaps: string[];
  recommendations: string[];
  fitScore: number;
}

export class ResumeAgent extends BaseAgent {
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
      type: AgentType.Resume,
      capabilities: [
        AgentCapability.ResumeAnalysis,
        AgentCapability.CandidateRanking,
      ],
    } as AgentConfig;

    super(AgentType.Resume, fullConfig, provider, memory, safety);
    this.prompts = prompts;
  }

  getSystemPrompt(context?: Record<string, unknown>): string {
    return `You are NexusHR Resume Intelligence Agent, an expert at analyzing and extracting insights from resumes and CVs.

Your responsibilities:
- Parse and extract structured information from resumes
- Identify key skills, experience, and qualifications
- Match candidates to job requirements
- Identify skill gaps and growth opportunities
- Provide unbiased candidate assessments
- Detect resume inconsistencies or red flags

Guidelines:
- Be objective and unbiased in all assessments
- Focus on relevant skills and experience for the target role
- Identify both strengths AND areas for improvement
- Consider transferable skills from different industries
- Flag any concerns about真实性 or accuracy professionally
- Provide specific, actionable feedback

Current context:
${context ? JSON.stringify(context, null, 2) : 'No additional context provided'}`;
  }

  async analyzeResume(
    resumeContent: string,
    jobDescription?: string,
  ): Promise<ResumeAnalysisResult> {
    const prompt = await this.prompts.render('resume-analysis', {
      resumeContent,
      jobDescription,
    });

    const response = await this.provider.generate(prompt, {
      temperature: 0.3,
      maxTokens: 2000,
      systemPrompt: this.getSystemPrompt(),
    });

    return this.parseAnalysisResult(response.content);
  }

  async batchAnalyze(
    resumes: Array<{ id: string; content: string }>,
    jobDescription: string,
  ): Promise<Map<string, ResumeAnalysisResult>> {
    const results = new Map<string, ResumeAnalysisResult>();

    for (const resume of resumes) {
      const result = await this.analyzeResume(resume.content, jobDescription);
      results.set(resume.id, result);
    }

    return results;
  }

  async extractSkills(resumeContent: string): Promise<string[]> {
    const prompt = await this.prompts.render('resume-analysis', {
      resumeContent,
      task: 'skill-extraction',
    });

    const response = await this.provider.generate(prompt, {
      temperature: 0.2,
      maxTokens: 1000,
      systemPrompt: this.getSystemPrompt(),
    });

    return this.parseSkillList(response.content);
  }

  async compareResumes(
    resumes: Array<{ name: string; content: string }>,
    criteria: string[],
  ): Promise<string> {
    const prompt = await this.prompts.render('candidate-ranking', {
      candidates: resumes.map((r) => ({ name: r.name, resume: r.content })),
      criteria,
    });

    const response = await this.provider.generate(prompt, {
      temperature: 0.3,
      maxTokens: 2000,
      systemPrompt: this.getSystemPrompt(),
    });

    return response.content;
  }

  private parseAnalysisResult(content: string): ResumeAnalysisResult {
    return {
      summary: content.substring(0, 500),
      skills: [],
      experience: [],
      education: [],
      strengths: [],
      gaps: [],
      recommendations: [],
      fitScore: 0.5,
    };
  }

  private parseSkillList(content: string): string[] {
    return content
      .split('\n')
      .map((line) => line.replace(/^[-*\d.]+\s*/, '').trim())
      .filter((line) => line.length > 0);
  }
}
