import { z } from 'zod';
import { ToolDefinition, AgentType } from '../types';

export class ToolRegistry {
  private tools: Map<string, ToolDefinition> = new Map();
  private toolsByAgent: Map<AgentType, string[]> = new Map();

  register(tool: ToolDefinition): void {
    this.tools.set(tool.name, tool);
  }

  registerForAgent(tool: ToolDefinition, agentType: AgentType): void {
    this.tools.set(tool.name, tool);
    const agentTools = this.toolsByAgent.get(agentType) ?? [];
    if (!agentTools.includes(tool.name)) {
      agentTools.push(tool.name);
    }
    this.toolsByAgent.set(agentType, agentTools);
  }

  getTool(name: string): ToolDefinition | undefined {
    return this.tools.get(name);
  }

  getToolsForAgent(agentType: AgentType): ToolDefinition[] {
    const toolNames = this.toolsByAgent.get(agentType) ?? [];
    return toolNames
      .map((name) => this.tools.get(name))
      .filter((t): t is ToolDefinition => t !== undefined);
  }

  getAllTools(): ToolDefinition[] {
    return Array.from(this.tools.values());
  }

  unregister(name: string): boolean {
    const tool = this.tools.get(name);
    if (!tool) return false;

    this.tools.delete(name);

    for (const [, toolNames] of this.toolsByAgent) {
      const index = toolNames.indexOf(name);
      if (index >= 0) toolNames.splice(index, 1);
    }

    return true;
  }

  clear(): void {
    this.tools.clear();
    this.toolsByAgent.clear();
  }
}

let globalToolRegistry: ToolRegistry | null = null;

export function getGlobalToolRegistry(): ToolRegistry {
  if (!globalToolRegistry) {
    globalToolRegistry = new ToolRegistry();
    registerDefaultTools(globalToolRegistry);
  }
  return globalToolRegistry;
}

export function setGlobalToolRegistry(registry: ToolRegistry): void {
  globalToolRegistry = registry;
}

function registerDefaultTools(registry: ToolRegistry): void {
  const defaultTools: ToolDefinition[] = [
    {
      name: 'search_knowledge_base',
      description: 'Search the organization knowledge base for information',
      parameters: z.object({
        query: z.string().describe('Search query string'),
        maxResults: z.number().optional().describe('Maximum number of results'),
        categories: z.array(z.string()).optional().describe('Categories to filter by'),
      }),
      handler: async (params) => {
        return `Knowledge base search results for: ${params.query}`;
      },
      enabled: true,
    },
    {
      name: 'lookup_employee',
      description: 'Look up employee information by name or ID',
      parameters: z.object({
        identifier: z.string().describe('Employee name or ID'),
        fields: z.array(z.string()).optional().describe('Specific fields to retrieve'),
      }),
      handler: async (params) => {
        return `Employee information for: ${params.identifier}`;
      },
      enabled: true,
    },
    {
      name: 'lookup_candidate',
      description: 'Look up candidate information by name or ID',
      parameters: z.object({
        identifier: z.string().describe('Candidate name or ID'),
        includeResume: z.boolean().optional().describe('Include resume data'),
      }),
      handler: async (params) => {
        return `Candidate information for: ${params.identifier}`;
      },
      enabled: true,
    },
    {
      name: 'lookup_policy',
      description: 'Look up company policy by name or keyword',
      parameters: z.object({
        policy: z.string().describe('Policy name or keyword'),
        version: z.string().optional().describe('Policy version'),
      }),
      handler: async (params) => {
        return `Policy information for: ${params.policy}`;
      },
      enabled: true,
    },
    {
      name: 'create_document_draft',
      description: 'Create a draft document (offer letter, review, etc.)',
      parameters: z.object({
        type: z.enum(['offer_letter', 'performance_review', 'job_description', 'other']).describe('Document type'),
        title: z.string().describe('Document title'),
        content: z.record(z.unknown()).describe('Document content fields'),
      }),
      handler: async (params) => {
        return `Document draft created: ${params.title}`;
      },
      enabled: true,
    },
    {
      name: 'schedule_action',
      description: 'Schedule an action or event in the system',
      parameters: z.object({
        action: z.string().describe('Action to schedule'),
        scheduledFor: z.string().describe('ISO datetime to schedule for'),
        participants: z.array(z.string()).optional().describe('Participants'),
        context: z.record(z.unknown()).optional().describe('Additional context'),
      }),
      handler: async (params) => {
        return `Action scheduled: ${params.action} for ${params.scheduledFor}`;
      },
      enabled: true,
    },
    {
      name: 'send_notification',
      description: 'Send a notification to a user or group',
      parameters: z.object({
        recipients: z.array(z.string()).describe('Recipient identifiers'),
        subject: z.string().describe('Notification subject'),
        message: z.string().describe('Notification message body'),
        priority: z.enum(['low', 'normal', 'high', 'urgent']).optional().describe('Priority level'),
        channel: z.enum(['email', 'in_app', 'slack', 'sms']).optional().describe('Notification channel'),
      }),
      handler: async (params) => {
        return `Notification sent to ${params.recipients.length} recipient(s)`;
      },
      enabled: true,
    },
    {
      name: 'generate_report',
      description: 'Generate an HR analytics report',
      parameters: z.object({
        reportType: z.enum(['headcount', 'attrition', 'diversity', 'performance', 'recruitment', 'engagement', 'custom']).describe('Type of report'),
        timeRange: z.string().describe('Time range for the report'),
        departments: z.array(z.string()).optional().describe('Departments to include'),
        metrics: z.array(z.string()).describe('Metrics to include'),
        format: z.enum(['text', 'json', 'csv']).optional().describe('Output format'),
      }),
      handler: async (params) => {
        return `Report generated: ${params.reportType} for ${params.timeRange}`;
      },
      enabled: true,
    },
    {
      name: 'fetch_analytics',
      description: 'Fetch analytics data for a specific metric',
      parameters: z.object({
        metric: z.string().describe('Analytics metric name'),
        timeRange: z.string().describe('Time range'),
        filters: z.record(z.unknown()).optional().describe('Additional filters'),
        granularity: z.enum(['day', 'week', 'month', 'quarter', 'year']).optional().describe('Data granularity'),
      }),
      handler: async (params) => {
        return `Analytics data for: ${params.metric}`;
      },
      enabled: true,
    },
  ];

  for (const tool of defaultTools) {
    registry.register(tool);
  }
}

export const TOOL_DEFINITIONS = {
  SEARCH_KNOWLEDGE_BASE: 'search_knowledge_base',
  LOOKUP_EMPLOYEE: 'lookup_employee',
  LOOKUP_CANDIDATE: 'lookup_candidate',
  LOOKUP_POLICY: 'lookup_policy',
  CREATE_DOCUMENT_DRAFT: 'create_document_draft',
  SCHEDULE_ACTION: 'schedule_action',
  SEND_NOTIFICATION: 'send_notification',
  GENERATE_REPORT: 'generate_report',
  FETCH_ANALYTICS: 'fetch_analytics',
} as const;
