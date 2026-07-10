import { v4 as uuidv4 } from 'uuid';
import {
  PromptTemplate,
  PromptVersion,
  PromptVersionStatus,
  AgentType,
  PromptVariable,
} from '../types';
import { PromptRegistry } from './registry';

export class PromptTemplateService {
  private registry: PromptRegistry;

  constructor(registry: PromptRegistry) {
    this.registry = registry;
  }

  async render(templateName: string, variables: Record<string, unknown>): Promise<string> {
    const template = this.registry.getTemplate(templateName);
    if (!template) {
      throw new PromptError(`Template "${templateName}" not found in registry`);
    }

    return this.renderTemplate(template.template, variables);
  }

  async renderVersioned(
    templateName: string,
    version: string,
    variables: Record<string, unknown>,
  ): Promise<string> {
    const templateVersion = this.registry.getVersion(templateName, version);
    if (!templateVersion) {
      throw new PromptError(
        `Template "${templateName}" version "${version}" not found`,
      );
    }

    return this.renderTemplate(templateVersion.template, variables);
  }

  async createTemplate(params: {
    name: string;
    template: string;
    variables: PromptVariable[];
    description: string;
    agentType: AgentType;
    tags?: string[];
    createdBy?: string;
  }): Promise<PromptTemplate> {
    const template: PromptTemplate = {
      id: uuidv4(),
      name: params.name,
      version: '1.0.0',
      template: params.template,
      variables: params.variables,
      description: params.description,
      agentType: params.agentType,
      tags: params.tags ?? [],
      metadata: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.registry.register(template);

    const version: PromptVersion = {
      id: uuidv4(),
      promptId: template.id,
      version: template.version,
      template: template.template,
      variables: template.variables,
      hash: this.hashTemplate(template.template),
      createdBy: params.createdBy ?? 'system',
      createdAt: new Date(),
      status: PromptVersionStatus.Active,
      changelog: 'Initial version',
    };

    this.registry.addVersion(template.name, version);

    return template;
  }

  async updateTemplate(
    templateName: string,
    updates: {
      template?: string;
      variables?: PromptVariable[];
      description?: string;
      tags?: string[];
      createdBy?: string;
    },
    changeLog?: string,
  ): Promise<PromptTemplate> {
    const existing = this.registry.getTemplate(templateName);
    if (!existing) {
      throw new PromptError(`Template "${templateName}" not found`);
    }

    const updated: PromptTemplate = {
      ...existing,
      template: updates.template ?? existing.template,
      variables: updates.variables ?? existing.variables,
      description: updates.description ?? existing.description,
      tags: updates.tags ?? existing.tags,
      updatedAt: new Date(),
    };

    const newVersion = this.bumpVersion(existing.version);
    updated.version = newVersion;

    this.registry.register(updated);

    const version: PromptVersion = {
      id: uuidv4(),
      promptId: existing.id,
      version: newVersion,
      template: updated.template,
      variables: updated.variables,
      hash: this.hashTemplate(updated.template),
      createdBy: updates.createdBy ?? 'system',
      createdAt: new Date(),
      status: PromptVersionStatus.Active,
      changelog: changeLog ?? `Updated to version ${newVersion}`,
    };

    const previousVersions = this.registry.getVersions(templateName);
    for (const prev of previousVersions ?? []) {
      if (prev.status === PromptVersionStatus.Active) {
        prev.status = PromptVersionStatus.Deprecated;
      }
    }

    this.registry.addVersion(templateName, version);

    return updated;
  }

  private renderTemplate(
    template: string,
    variables: Record<string, unknown>,
  ): string {
    let rendered = template;

    for (const [key, value] of Object.entries(variables)) {
      const placeholder = `{{${key}}}`;
      const stringValue = typeof value === 'object'
        ? JSON.stringify(value, null, 2)
        : String(value);
      rendered = rendered.replaceAll(placeholder, stringValue);
    }

    const unmatched = rendered.match(/\{\{[\w.-]+\}\}/g);
    if (unmatched) {
      throw new PromptError(
        `Missing template variables: ${unmatched.join(', ')}`,
      );
    }

    return rendered;
  }

  private bumpVersion(currentVersion: string): string {
    const parts = currentVersion.split('.').map(Number);
    parts[2] = (parts[2] ?? 0) + 1;
    if ((parts[2] ?? 0) >= 100) {
      parts[2] = 0;
      parts[1] = (parts[1] ?? 0) + 1;
    }
    return parts.join('.');
  }

  private hashTemplate(template: string): string {
    let hash = 0;
    for (let i = 0; i < template.length; i++) {
      const char = template.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
  }

  getTemplate(templateName: string): PromptTemplate | undefined {
    return this.registry.getTemplate(templateName);
  }

  getTemplatesByAgent(agentType: AgentType): PromptTemplate[] {
    return this.registry.getTemplatesByAgent(agentType);
  }

  listTemplates(): PromptTemplate[] {
    return this.registry.listTemplates();
  }
}

export class PromptError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PromptError';
  }
}

export * from './registry';
export * from './templates/job-description';
export * from './templates/resume-analysis';
export * from './templates/interview-questions';
export * from './templates/candidate-ranking';
export * from './templates/offer-letter';
export * from './templates/policy-explanation';
export * from './templates/performance-review';
export * from './templates/learning-path';
export * from './templates/employee-feedback';
export * from './templates/general-hr';
