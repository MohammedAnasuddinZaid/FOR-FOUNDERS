import { PromptTemplate, AgentType, PromptVariable } from '../../types';

export const POLICY_EXPLANATION_TEMPLATE: PromptTemplate = {
  id: 'prompt-policy-explanation',
  name: 'policy-explanation',
  version: '1.0.0',
  description: 'Explains company policies in simple terms',
  agentType: AgentType.HRAssistant,
  tags: ['hr', 'policy', 'compliance', 'employee'],
  metadata: { category: 'hr' },
  createdAt: new Date(),
  updatedAt: new Date(),
  template: `Explain the following company policy in clear, simple terms.

Policy Name: {{policyName}}
Employee Question: {{question}}

Please provide:
1. **Policy Summary**: What this policy covers in simple terms
2. **Key Points**: The most important things to know
3. **Eligibility**: Who is covered and under what conditions
4. **Process**: Step-by-step how to use or comply with this policy
5. **Deadlines**: Any important timeframes or notices
6. **Exceptions**: Known exceptions or special circumstances
7. **Related Policies**: Other policies that may be relevant
8. **Contact**: Who to reach out to for more information

Tone guidelines:
- Be friendly and approachable
- Use plain language, avoid legalese
- Use examples when helpful
- Clarify if you're unsure about specific details
- Remind employees to check the official policy document for exact wording
- If the question involves sensitive matters, maintain appropriate discretion`,
  variables: [
    { name: 'policyName', description: 'Name of the policy', required: true, type: 'string' },
    { name: 'question', description: 'Employee question about the policy', required: true, type: 'string' },
  ],
};
