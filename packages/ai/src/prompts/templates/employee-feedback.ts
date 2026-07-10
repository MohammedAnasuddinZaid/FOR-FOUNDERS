import { PromptTemplate, AgentType, PromptVariable } from '../../types';

export const EMPLOYEE_FEEDBACK_TEMPLATE: PromptTemplate = {
  id: 'prompt-employee-feedback',
  name: 'employee-feedback',
  version: '1.0.0',
  description: 'Analyzes employee feedback and sentiment',
  agentType: AgentType.Performance,
  tags: ['feedback', 'sentiment', 'analysis', 'engagement'],
  metadata: { category: 'performance' },
  createdAt: new Date(),
  updatedAt: new Date(),
  template: `Analyze the following employee feedback data.

Feedback Entries:
{{#each feedback}}
[Entry {{@index | plus1}}] {{this}}
{{/each}}

{{#if context}}
Additional Context:
{{context}}
{{/if}}

Provide a comprehensive analysis:

1. **Overall Sentiment**: Positive, Negative, or Neutral with score
2. **Key Themes**: Recurring topics and patterns
3. **Sentiment Breakdown**: By category or aspect
4. **Actionable Insights**: Specific findings that need attention
5. **Priority Issues**: Items ranked by urgency and impact
6. **Positive Highlights**: Areas of strength and satisfaction
7. **Trend Analysis**: Any changes or patterns over time
8. **Recommendations**: Suggested actions based on the feedback

Also provide:
- A sentiment score (-1.0 to 1.0) for each feedback entry
- Top 3 most critical issues to address
- Top 3 things the organization is doing well
- Suggested follow-up questions for deeper understanding

Maintain confidentiality - do not attribute specific comments to individuals.`,
  variables: [
    { name: 'feedback', description: 'Array of feedback entries', required: true, type: 'array' },
    { name: 'context', description: 'Additional context', required: false, type: 'object' },
  ],
};
