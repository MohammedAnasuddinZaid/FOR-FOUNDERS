import { PromptTemplate, AgentType, PromptVariable } from '../../types';

export const INTERVIEW_QUESTIONS_TEMPLATE: PromptTemplate = {
  id: 'prompt-interview-questions',
  name: 'interview-questions',
  version: '1.0.0',
  description: 'Generates structured interview questions for a role',
  agentType: AgentType.Interviewer,
  tags: ['interview', 'questions', 'hiring', 'assessment'],
  metadata: { category: 'recruitment' },
  createdAt: new Date(),
  updatedAt: new Date(),
  template: `Generate {{questionCount}} structured interview questions for the following role.

Role: {{role}}
Seniority Level: {{seniority}}
Interview Type: {{interviewType}}
Required Skills: {{#each skills}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
{{#if companyValues}}Company Values: {{#each companyValues}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}{{/if}}

For each question, provide:
1. **Category**: Technical, Behavioral, Situational, or Culture Fit
2. **Question**: The actual interview question
3. **Difficulty**: Basic, Intermediate, or Advanced
4. **Expected Answer**: Key points a good answer should cover
5. **Evaluation Criteria**: Specific things to listen for
6. **Time Allocation**: Suggested minutes for this question

Guidelines for question generation:
- Cover technical skills, problem-solving, behavioral traits, and culture fit
- Avoid yes/no questions - ask open-ended questions
- Use behavioral questions (STAR method) for soft skills
- Use practical scenarios for technical assessment
- Include questions that assess company values alignment
- Ensure questions are appropriate for the seniority level
- Avoid any discriminatory or biased questions
- Include at least one question about diversity and inclusion`,
  variables: [
    { name: 'role', description: 'Job role/title', required: true, type: 'string' },
    { name: 'seniority', description: 'Seniority level', required: true, type: 'string' },
    { name: 'skills', description: 'Required skills array', required: true, type: 'array' },
    { name: 'interviewType', description: 'Type of interview', required: true, type: 'string' },
    { name: 'questionCount', description: 'Number of questions to generate', required: true, type: 'number' },
    { name: 'companyValues', description: 'Company values', required: false, type: 'array' },
  ],
};
