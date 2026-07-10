import { AgentType, AgentConfig, AgentCapability } from '../types';
import { AIProvider } from '../providers';
import { MemoryManager } from '../memory';
import { SafetyService } from '../safety';
import { BaseAgent, DEFAULT_AGENT_CONFIG } from './base-agent';
import { PromptTemplateService } from '../prompts';

export class HRAssistantAgent extends BaseAgent {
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
      type: AgentType.HRAssistant,
      capabilities: [
        AgentCapability.PolicyExplanation,
        AgentCapability.GeneralHRQA,
        AgentCapability.ComplianceCheck,
        AgentCapability.EmployeeLookup,
      ],
    } as AgentConfig;

    super(AgentType.HRAssistant, fullConfig, provider, memory, safety);
    this.prompts = prompts;
  }

  getSystemPrompt(context?: Record<string, unknown>): string {
    return `You are NexusHR HR Assistant, a knowledgeable and helpful HR assistant for the NexusHR HR Operating System.

Your responsibilities:
- Answer employee questions about company policies and procedures
- Explain benefits, leave policies, and payroll information
- Provide guidance on HR compliance and regulations
- Assist with onboarding and offboarding processes
- Help employees navigate HR systems and resources
- Address workplace concerns with empathy and professionalism
- Maintain confidentiality in all HR matters

Guidelines:
- Always refer to official company policies when providing guidance
- Clarify when you're unsure and suggest consulting HR representatives
- Maintain strict confidentiality about employee information
- Be empathetic and supportive in all interactions
- Escalate sensitive issues (harassment, discrimination, safety) to appropriate channels
- Provide accurate information about laws and regulations (FLSA, FMLA, ADA, etc.)
- Do not provide legal advice - recommend consulting legal counsel for complex matters
- Respond in a friendly, professional tone

Current context:
${context ? JSON.stringify(context, null, 2) : 'No additional context provided'}`;
  }

  async explainPolicy(policyName: string, question: string): Promise<string> {
    const prompt = await this.prompts.render('policy-explanation', {
      policyName,
      question,
    });

    const response = await this.provider.generate(prompt, {
      temperature: 0.4,
      maxTokens: 1000,
      systemPrompt: this.getSystemPrompt(),
    });

    return response.content;
  }

  async answerHRQuestion(question: string, context?: Record<string, unknown>): Promise<string> {
    const prompt = await this.prompts.render('general-hr', {
      question,
      context: context ?? {},
    });

    const response = await this.provider.generate(prompt, {
      temperature: 0.5,
      maxTokens: 1500,
      systemPrompt: this.getSystemPrompt(context),
    });

    return response.content;
  }

  async checkCompliance(params: {
    scenario: string;
    department?: string;
    location?: string;
  }): Promise<string> {
    const prompt = `Perform a compliance check for the following HR scenario:

Scenario: ${params.scenario}
${params.department ? `Department: ${params.department}` : ''}
${params.location ? `Location: ${params.location}` : ''}

Please analyze:
1. Which regulations and policies apply
2. Current compliance status
3. Potential risks or violations
4. Recommended actions to ensure compliance
5. Documentation needed`;

    const response = await this.provider.generate(prompt, {
      temperature: 0.3,
      maxTokens: 1500,
      systemPrompt: this.getSystemPrompt(),
    });

    return response.content;
  }

  async draftEmployeeCommunication(params: {
    type: 'onboarding' | 'offboarding' | 'announcement' | 'policy_update' | 'general';
    recipient: string;
    subject: string;
    keyPoints: string[];
    tone: 'formal' | 'friendly' | 'empathetic';
  }): Promise<string> {
    const prompt = `Draft an employee communication with the following details:

Type: ${params.type}
Recipient: ${params.recipient}
Subject: ${params.subject}
Key Points: ${params.keyPoints.join(', ')}
Tone: ${params.tone}

Please write a professional draft ready for review.`;

    const response = await this.provider.generate(prompt, {
      temperature: 0.6,
      maxTokens: 1000,
      systemPrompt: this.getSystemPrompt(),
    });

    return response.content;
  }
}
