import { PromptTemplate, AgentType, PromptVariable } from '../../types';

export const OFFER_LETTER_TEMPLATE: PromptTemplate = {
  id: 'prompt-offer-letter',
  name: 'offer-letter',
  version: '1.0.0',
  description: 'Drafts a professional offer letter',
  agentType: AgentType.Recruiter,
  tags: ['recruitment', 'offer', 'hiring'],
  metadata: { category: 'recruitment' },
  createdAt: new Date(),
  updatedAt: new Date(),
  template: `Draft a professional offer letter with the following details:

Candidate Name: {{candidateName}}
Position: {{position}}
Start Date: {{startDate}}
Salary: {{salary}}
Benefits: {{#each benefits}}- {{this}}
{{/each}}
Company Name: {{companyName}}
Manager Name: {{managerName}}

The offer letter should include:
1. **Header**: Company letterhead with date
2. **Offer**: Enthusiastic offer statement for the position
3. **Compensation**: Salary details, payment frequency, and currency
4. **Benefits Summary**: Overview of benefits package
5. **Start Details**: Start date, reporting structure, orientation information
6. **Conditions**: Any contingencies (background check, references, etc.)
7. **At-Will Employment**: Standard at-will employment clause
8. **Acceptance**: Instructions for accepting the offer with deadline
9. **Confidentiality**: Standard confidentiality reminder
10. **Closing**: Warm closing with contact information

Use a professional, welcoming tone. Format as a formal business letter.
Include placeholders in [brackets] for any information that needs manual review.`,
  variables: [
    { name: 'candidateName', description: 'Full name of candidate', required: true, type: 'string' },
    { name: 'position', description: 'Job title offered', required: true, type: 'string' },
    { name: 'startDate', description: 'Proposed start date', required: true, type: 'string' },
    { name: 'salary', description: 'Salary amount', required: true, type: 'string' },
    { name: 'benefits', description: 'Benefit items', required: true, type: 'array' },
    { name: 'companyName', description: 'Company legal name', required: true, type: 'string' },
    { name: 'managerName', description: 'Hiring manager name', required: true, type: 'string' },
  ],
};
