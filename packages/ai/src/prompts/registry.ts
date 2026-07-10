import { PromptTemplate, PromptVersion, AgentType } from '../types';

export class PromptRegistry {
  private templates: Map<string, PromptTemplate> = new Map();
  private versions: Map<string, PromptVersion[]> = new Map();
  private templatesByAgent: Map<AgentType, PromptTemplate[]> = new Map();

  register(template: PromptTemplate): void {
    this.templates.set(template.name, template);

    const agentTemplates = this.templatesByAgent.get(template.agentType) ?? [];
    const existingIndex = agentTemplates.findIndex((t) => t.name === template.name);

    if (existingIndex >= 0) {
      agentTemplates[existingIndex] = template;
    } else {
      agentTemplates.push(template);
    }

    this.templatesByAgent.set(template.agentType, agentTemplates);
  }

  getTemplate(name: string): PromptTemplate | undefined {
    return this.templates.get(name);
  }

  getTemplatesByAgent(agentType: AgentType): PromptTemplate[] {
    return this.templatesByAgent.get(agentType) ?? [];
  }

  listTemplates(): PromptTemplate[] {
    return Array.from(this.templates.values());
  }

  addVersion(templateName: string, version: PromptVersion): void {
    const existingVersions = this.versions.get(templateName) ?? [];
    existingVersions.push(version);
    this.versions.set(templateName, existingVersions);
  }

  getVersions(templateName: string): PromptVersion[] | undefined {
    return this.versions.get(templateName);
  }

  getVersion(templateName: string, version: string): PromptVersion | undefined {
    const versions = this.versions.get(templateName);
    if (!versions) return undefined;

    if (version === 'latest') {
      return versions[versions.length - 1];
    }

    return versions.find((v) => v.version === version);
  }

  getActiveVersion(templateName: string): PromptVersion | undefined {
    const versions = this.versions.get(templateName);
    if (!versions) return undefined;

    return versions.find((v) => v.status === 'active' as any) ?? versions[versions.length - 1];
  }

  unregister(name: string): boolean {
    const template = this.templates.get(name);
    if (!template) return false;

    this.templates.delete(name);

    const agentTemplates = this.templatesByAgent.get(template.agentType);
    if (agentTemplates) {
      const filtered = agentTemplates.filter((t) => t.name !== name);
      this.templatesByAgent.set(template.agentType, filtered);
    }

    return true;
  }

  clear(): void {
    this.templates.clear();
    this.versions.clear();
    this.templatesByAgent.clear();
  }

  getStats(): {
    totalTemplates: number;
    totalVersions: number;
    templatesByAgent: Record<string, number>;
  } {
    const byAgent: Record<string, number> = {};
    for (const [agent, templates] of this.templatesByAgent) {
      byAgent[agent] = templates.length;
    }

    let totalVersions = 0;
    for (const [, versions] of this.versions) {
      totalVersions += versions.length;
    }

    return {
      totalTemplates: this.templates.size,
      totalVersions,
      templatesByAgent: byAgent,
    };
  }
}

let globalRegistry: PromptRegistry | null = null;

export function getGlobalRegistry(): PromptRegistry {
  if (!globalRegistry) {
    globalRegistry = new PromptRegistry();
  }
  return globalRegistry;
}

export function setGlobalRegistry(registry: PromptRegistry): void {
  globalRegistry = registry;
}
