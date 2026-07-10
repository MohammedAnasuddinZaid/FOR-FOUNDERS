import { PromptTemplate, AgentType, PromptVariable } from '../../types';

export const LEARNING_PATH_TEMPLATE: PromptTemplate = {
  id: 'prompt-learning-path',
  name: 'learning-path',
  version: '1.0.0',
  description: 'Recommends personalized learning paths',
  agentType: AgentType.Learning,
  tags: ['learning', 'development', 'skills', 'training'],
  metadata: { category: 'learning' },
  createdAt: new Date(),
  updatedAt: new Date(),
  template: `Create a personalized learning path for professional development.

Employee: {{employeeName}}
Current Role: {{currentRole}}
{{#if targetRole}}Target Role: {{targetRole}}{{/if}}

Current Skills:
{{#each currentSkills}}
- {{this}}
{{/each}}

Desired Skills to Develop:
{{#each desiredSkills}}
- {{this}}
{{/each}}

Time Commitment Available: {{timeCommitment}}
{{#if learningStyle}}Preferred Learning Style: {{learningStyle}}{{/if}}
{{#if budget}}Budget: {{budget}}{{/if}}

Design a comprehensive learning path that includes:

1. **Skill Gap Analysis**: Current vs. desired proficiency levels
2. **Learning Objectives**: Clear, measurable goals for each skill
3. **Recommended Resources**:
   - Online courses (platform, duration, level)
   - Books and articles
   - Certifications (if applicable)
   - Hands-on projects and practice
   - Mentorship opportunities
4. **Learning Timeline**: Phased schedule with milestones
5. **Success Metrics**: How to measure progress for each skill
6. **Alternative Paths**: Different approaches based on learning style

Consider:
- Prioritize skills by impact and learning dependency
- Mix formal and informal learning methods
- Include practical application opportunities
- Align with career growth objectives
- Recommend internal resources when available
- Suggest communities and networking opportunities`,
  variables: [
    { name: 'employeeName', description: 'Employee name', required: true, type: 'string' },
    { name: 'currentRole', description: 'Current job role', required: true, type: 'string' },
    { name: 'targetRole', description: 'Target career role', required: false, type: 'string' },
    { name: 'currentSkills', description: 'Current skill set', required: true, type: 'array' },
    { name: 'desiredSkills', description: 'Skills to develop', required: true, type: 'array' },
    { name: 'timeCommitment', description: 'Available time for learning', required: true, type: 'string' },
    { name: 'learningStyle', description: 'Preferred learning style', required: false, type: 'string' },
    { name: 'budget', description: 'Training budget available', required: false, type: 'string' },
  ],
};
