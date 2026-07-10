import { PromptTemplate, AgentType, PromptVariable } from '../../types';

export const CANDIDATE_RANKING_TEMPLATE: PromptTemplate = {
  id: 'prompt-candidate-ranking',
  name: 'candidate-ranking',
  version: '1.0.0',
  description: 'Ranks candidates against job requirements',
  agentType: AgentType.Recruiter,
  tags: ['recruitment', 'candidate', 'ranking', 'comparison'],
  metadata: { category: 'recruitment' },
  createdAt: new Date(),
  updatedAt: new Date(),
  template: `Compare and rank the following candidates for the position: {{jobTitle}}

Job Requirements:
{{#each requirements}}
- {{this}}
{{/each}}

Candidates:
{{#each candidates}}
### Candidate {{@index | plus1}}: {{name}}
- Skills: {{#each skills}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- Experience: {{experience}}
- Education: {{education}}
{{/each}}

{{#if criteria}}
Ranking Criteria:
{{#each criteria}}
- {{this}}
{{/each}}
{{/if}}

Please provide:
1. **Overall Ranking**: List candidates from best to worst fit
2. **Fit Scores**: Percentage match for each candidate with justification
3. **Strengths Comparison**: What each candidate excels at
4. **Gaps Analysis**: Missing requirements per candidate
5. **Interview Recommendations**: Suggested focus areas for each candidate
6. **Additional Considerations**: Culture fit potential, growth trajectory, uniqueness

Use objective, criteria-based comparisons. Provide specific evidence from candidate profiles.`,
  variables: [
    { name: 'jobTitle', description: 'Job title being ranked for', required: true, type: 'string' },
    { name: 'requirements', description: 'Job requirements', required: true, type: 'array' },
    { name: 'candidates', description: 'Array of candidate objects', required: true, type: 'array' },
    { name: 'criteria', description: 'Ranking criteria', required: false, type: 'array' },
  ],
};
