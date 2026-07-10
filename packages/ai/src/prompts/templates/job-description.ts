import { PromptTemplate, AgentType, PromptVariable } from '../../types';

export const JOB_DESCRIPTION_TEMPLATE: PromptTemplate = {
  id: 'prompt-job-description',
  name: 'job-description',
  version: '1.0.0',
  description: 'Generates a professional, inclusive job description',
  agentType: AgentType.Recruiter,
  tags: ['recruitment', 'job-description', 'hiring'],
  metadata: { category: 'recruitment' },
  createdAt: new Date(),
  updatedAt: new Date(),
  template: `Generate a professional and inclusive job description for the following role.

Job Title: {{title}}
Department: {{department}}
Level: {{level}}
Location: {{location}}

Key Responsibilities:
{{#each responsibilities}}
- {{this}}
{{/each}}

Requirements:
{{#each requirements}}
- {{this}}
{{/each}}

{{#if preferred}}
Preferred Qualifications:
{{#each preferred}}
- {{this}}
{{/each}}
{{/if}}

{{#if benefits}}
Benefits:
{{#each benefits}}
- {{this}}
{{/each}}
{{/if}}

{{#if companyInfo}}
Company Information:
{{companyInfo}}
{{/if}}

Please generate a complete job description that:
1. Has an engaging summary about the role and company
2. Lists responsibilities in order of importance
3. Distinguishes between required and preferred qualifications
4. Uses inclusive language that appeals to diverse candidates
5. Includes information about company culture and values
6. Specifies any physical requirements or work conditions
7. Includes equal opportunity employer statement
8. Is optimized for both job boards and company career page`,
  variables: [
    { name: 'title', description: 'Job title', required: true, type: 'string' },
    { name: 'department', description: 'Department name', required: true, type: 'string' },
    { name: 'level', description: 'Seniority level', required: true, type: 'string' },
    { name: 'location', description: 'Job location', required: true, type: 'string' },
    { name: 'responsibilities', description: 'Key responsibilities', required: true, type: 'array' },
    { name: 'requirements', description: 'Job requirements', required: true, type: 'array' },
    { name: 'preferred', description: 'Preferred qualifications', required: false, type: 'array' },
    { name: 'benefits', description: 'Benefits offered', required: false, type: 'array' },
    { name: 'companyInfo', description: 'Company information', required: false, type: 'string' },
  ],
};
