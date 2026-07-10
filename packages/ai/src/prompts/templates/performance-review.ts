import { PromptTemplate, AgentType, PromptVariable } from '../../types';

export const PERFORMANCE_REVIEW_TEMPLATE: PromptTemplate = {
  id: 'prompt-performance-review',
  name: 'performance-review',
  version: '1.0.0',
  description: 'Drafts a constructive performance review',
  agentType: AgentType.Performance,
  tags: ['performance', 'review', 'feedback', 'goals'],
  metadata: { category: 'performance' },
  createdAt: new Date(),
  updatedAt: new Date(),
  template: `Draft a performance review for the following employee.

Employee Name: {{employeeName}}
Reviewer Name: {{reviewerName}}
Review Period: {{period}}

Key Achievements:
{{#each achievements}}
- {{this}}
{{/each}}

Areas for Improvement:
{{#each areasForImprovement}}
- {{this}}
{{/each}}

Goals for Next Period:
{{#each goals}}
- {{this}}
{{/each}}

{{#if overallRating}}Overall Rating: {{overallRating}}/5{{/if}}

Structure the review as follows:
1. **Executive Summary**: Brief overview of overall performance
2. **Achievements & Contributions**: Specific accomplishments with impact
3. **Strengths**: Key strengths demonstrated during the period
4. **Development Areas**: Constructive feedback with specific examples
5. **Goals & Objectives**: SMART goals for the next review period
6. **Development Plan**: Recommended training or growth opportunities
7. **Overall Assessment**: Summary with recognition and forward-looking statement

Guidelines:
- Use specific, behavioral examples (not personal traits)
- Balance positive feedback with constructive development areas
- Focus on outcomes and impact
- Maintain a supportive, growth-oriented tone
- Avoid vague language - be specific about expectations
- Ensure feedback is fair and unbiased
- Include the employee's perspective where relevant`,
  variables: [
    { name: 'employeeName', description: 'Employee full name', required: true, type: 'string' },
    { name: 'reviewerName', description: 'Reviewer/manager name', required: true, type: 'string' },
    { name: 'period', description: 'Review period description', required: true, type: 'string' },
    { name: 'achievements', description: 'List of achievements', required: true, type: 'array' },
    { name: 'areasForImprovement', description: 'Areas needing improvement', required: true, type: 'array' },
    { name: 'goals', description: 'Goals for next period', required: true, type: 'array' },
    { name: 'overallRating', description: 'Overall numerical rating', required: false, type: 'number' },
  ],
};
