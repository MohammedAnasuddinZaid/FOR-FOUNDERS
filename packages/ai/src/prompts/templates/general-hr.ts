import { PromptTemplate, AgentType, PromptVariable } from '../../types';

export const GENERAL_HR_TEMPLATE: PromptTemplate = {
  id: 'prompt-general-hr',
  name: 'general-hr',
  version: '1.0.0',
  description: 'Answers general HR-related questions',
  agentType: AgentType.HRAssistant,
  tags: ['hr', 'general', 'qa', 'employee'],
  metadata: { category: 'hr' },
  createdAt: new Date(),
  updatedAt: new Date(),
  template: `Answer the following HR-related question:

Question: {{question}}

{{#if context}}Context:
{{{context}}}{{/if}}

Please provide:
1. **Direct Answer**: Clear, concise response to the question
2. **Key Details**: Important information the employee should know
3. **Process**: Steps to take if action is required (with specific guidance like who to contact, what forms, etc.)
4. **Deadlines**: Any relevant timeframes or dates
5. **Related Policies**: Other policies or resources that may be relevant
6. **Contact Information**: Recommended HR contact or department

Guidelines:
- Start with the most important information first
- Use plain language - avoid HR jargon unless necessary
- If the question involves legal matters, clarify your limitations
- When uncertain, acknowledge it and suggest where to find accurate information
- Be empathetic and supportive in tone
- Include links or references to specific policy documents when available
- For sensitive topics, maintain appropriate discretion and privacy

If you need more information to answer accurately, ask clarifying questions before providing a complete answer.`,
  variables: [
    { name: 'question', description: 'HR question from employee', required: true, type: 'string' },
    { name: 'context', description: 'Additional context', required: false, type: 'object' },
  ],
};
