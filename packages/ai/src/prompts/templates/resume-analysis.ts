import { PromptTemplate, AgentType, PromptVariable } from '../../types';

export const RESUME_ANALYSIS_TEMPLATE: PromptTemplate = {
  id: 'prompt-resume-analysis',
  name: 'resume-analysis',
  version: '1.0.0',
  description: 'Analyzes a resume against job requirements',
  agentType: AgentType.Resume,
  tags: ['resume', 'analysis', 'candidate', 'screening'],
  metadata: { category: 'recruitment' },
  createdAt: new Date(),
  updatedAt: new Date(),
  template: `Analyze the following resume{{#if jobDescription}} against the provided job description{{/if}}.

Resume Content:
{{resumeContent}}

{{#if jobDescription}}
Job Description:
{{jobDescription}}
{{/if}}

{{#if task}}
Task: {{task}}
{{/if}}

Please provide a structured analysis including:
1. **Summary**: Brief overview of the candidate's profile
2. **Skills Identified**: Technical and soft skills found in the resume
3. **Experience**: Key roles, companies, and durations with notable achievements
4. **Education**: Degrees, institutions, and certifications
5. **Strengths**: Top qualifications that stand out{{#if jobDescription}} for this role{{/if}}
6. **Gaps**: Missing skills or experience{{#if jobDescription}} relevant to the role{{/if}}
7. **Fit Score**: {{#if jobDescription}}Overall match percentage with justification{{else}}Overall assessment{{/if}}
8. **Recommendations**: Suggested next steps or follow-up questions
9. **Red Flags**: Any concerns about employment gaps, inconsistencies, or missing information

Be objective and focus on facts presented in the resume. Do not infer information not present.`,
  variables: [
    { name: 'resumeContent', description: 'Full text content of the resume', required: true, type: 'string' },
    { name: 'jobDescription', description: 'Job description to compare against', required: false, type: 'string' },
    { name: 'task', description: 'Specific analysis task', required: false, type: 'string' },
  ],
};
