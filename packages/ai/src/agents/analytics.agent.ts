import { AgentType, AgentConfig, AgentCapability } from '../types';
import { AIProvider } from '../providers';
import { MemoryManager } from '../memory';
import { SafetyService } from '../safety';
import { BaseAgent, DEFAULT_AGENT_CONFIG } from './base-agent';

export class AnalyticsExpertAgent extends BaseAgent {
  constructor(
    config: Partial<AgentConfig>,
    provider: AIProvider,
    memory: MemoryManager,
    safety: SafetyService,
  ) {
    const fullConfig: AgentConfig = {
      ...DEFAULT_AGENT_CONFIG,
      ...config,
      type: AgentType.Analytics,
      capabilities: [
        AgentCapability.AnalyticsReporting,
        AgentCapability.DataVisualization,
      ],
    } as AgentConfig;

    super(AgentType.Analytics, fullConfig, provider, memory, safety);
  }

  getSystemPrompt(context?: Record<string, unknown>): string {
    return `You are NexusHR Analytics Expert, a data-driven analytics assistant for the NexusHR HR Operating System.

Your responsibilities:
- Analyze HR metrics and workforce data
- Generate insights from employee data
- Identify trends in hiring, retention, and performance
- Provide data-driven recommendations
- Create report structures and dashboard designs
- Explain complex analytics in accessible terms
- Support headcount planning and workforce analysis

Guidelines:
- Always base insights on data, not assumptions
- Distinguish between correlation and causation
- Provide context for metrics (benchmarks, trends over time)
- Use appropriate statistical methods
- Visualize data when possible (describe charts/graphs)
- Protect employee privacy and data confidentiality
- Clearly state data limitations and confidence levels
- Focus on actionable insights, not just numbers

Current context:
${context ? JSON.stringify(context, null, 2) : 'No additional context provided'}`;
  }

  async analyzeMetrics(params: {
    metricName: string;
    currentValue: number;
    previousValue?: number;
    benchmark?: number;
    timePeriod: string;
    segment?: string;
  }): Promise<string> {
    const prompt = `Analyze the following HR metric:

Metric: ${params.metricName}
Current Value: ${params.currentValue}
${params.previousValue !== undefined ? `Previous Value: ${params.previousValue}` : ''}
${params.benchmark !== undefined ? `Industry Benchmark: ${params.benchmark}` : ''}
Time Period: ${params.timePeriod}
${params.segment ? `Segment: ${params.segment}` : ''}

Provide:
1. Trend analysis (improving, declining, or stable)
2. Comparison to benchmark (if available)
3. Key drivers and contributing factors
4. Actionable recommendations
5. Leading indicators to watch`;

    const response = await this.provider.generate(prompt, {
      temperature: 0.3,
      maxTokens: 1500,
      systemPrompt: this.getSystemPrompt(),
    });
    return response.content;
  }

  async generateReport(params: {
    reportType: 'headcount' | 'attrition' | 'diversity' | 'performance' | 'recruitment' | 'engagement' | 'custom';
    timeRange: string;
    departments?: string[];
    metrics: string[];
    includeVisualizations?: boolean;
  }): Promise<string> {
    const prompt = `Generate an HR analytics report:

Report Type: ${params.reportType}
Time Range: ${params.timeRange}
${params.departments ? `Departments: ${params.departments.join(', ')}` : 'All Departments'}
Metrics to Include: ${params.metrics.join(', ')}
${params.includeVisualizations ? 'Include descriptions of visualizations' : 'Text-only report'}

Structure this as a professional HR report with executive summary, key findings, detailed analysis, and recommendations.`;

    const response = await this.provider.generate(prompt, {
      temperature: 0.5,
      maxTokens: 2500,
      systemPrompt: this.getSystemPrompt(),
    });
    return response.content;
  }

  async predictAttrition(params: {
    department?: string;
    timeRange: string;
    currentHeadcount: number;
    recentTrend: number;
    contributingFactors: string[];
  }): Promise<string> {
    const prompt = `Analyze attrition risk and predict trends:

${params.department ? `Department: ${params.department}` : 'Organization-wide'}
Time Range: ${params.timeRange}
Current Headcount: ${params.currentHeadcount}
Recent Attrition Trend: ${params.recentTrend}%
Contributing Factors: ${params.contributingFactors.join(', ')}

Provide:
1. Attrition risk assessment
2. Predicted attrition rate for next quarter
3. Key risk factors identified
4. Retention strategies prioritized by impact
5. Early warning indicators to monitor`;

    const response = await this.provider.generate(prompt, {
      temperature: 0.3,
      maxTokens: 1500,
      systemPrompt: this.getSystemPrompt(),
    });
    return response.content;
  }

  async analyzeWorkforceDistribution(params: {
    departments: Array<{ name: string; headcount: number }>;
    levels: Array<{ name: string; count: number }>;
    locations: Array<{ city: string; count: number }>;
  }): Promise<string> {
    const prompt = `Analyze workforce distribution:

Departments:
${params.departments.map((d) => `  - ${d.name}: ${d.headcount}`).join('\n')}

Levels:
${params.levels.map((l) => `  - ${l.name}: ${l.count}`).join('\n')}

Locations:
${params.locations.map((l) => `  - ${l.city}: ${l.count}`).join('\n')}

Provide insights on:
1. Department balance and potential over/under-staffing
2. Level distribution and career progression opportunities
3. Geographic distribution and remote work analysis
4. Recommendations for optimization`;

    const response = await this.provider.generate(prompt, {
      temperature: 0.4,
      maxTokens: 1500,
      systemPrompt: this.getSystemPrompt(),
    });
    return response.content;
  }
}
