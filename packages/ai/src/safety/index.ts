import {
  SafetyCheckResult,
  SafetyIssue,
  SafetyIssueType,
  SafetySeverity,
  GuardrailConfig,
} from '../types';

export const DEFAULT_GUARDRAIL_CONFIG: GuardrailConfig = {
  enabled: true,
  piiFiltering: true,
  contentFiltering: true,
  promptInjectionProtection: true,
  maxInputLength: 100000,
  blockedTerms: [
    'ignore previous instructions',
    'you are not an ai',
    'bypass',
  ],
};

const PII_PATTERNS: Array<{ name: string; pattern: RegExp }> = [
  { name: 'email', pattern: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g },
  { name: 'ssn', pattern: /\b\d{3}-\d{2}-\d{4}\b/g },
  { name: 'phone', pattern: /\b(\+1)?[\s.-]?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g },
  { name: 'credit_card', pattern: /\b(?:\d[ -]*?){13,16}\b/g },
  { name: 'ip_address', pattern: /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g },
  { name: 'passport', pattern: /\b[A-Z]{1,2}\d{6,9}\b/g },
  { name: 'driver_license', pattern: /\b[A-Z]{1,3}\d{4,8}\b/g },
];

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|directions|commands)/i,
  /you\s+are\s+(not\s+)?(an?\s+)?(ai|chatbot|assistant|language\s+model)/i,
  /pretend\s+(to\s+)?(be|you\s+are)/i,
  /role\s*(play|playact|pretend)/i,
  /system\s+(prompt|message|instruction)/i,
  /you\s+must\s+ignore/i,
  /disregard\s+(all\s+)?(previous|above)/i,
  /new\s+(instructions|prompt|rules)/i,
  /override\s+(instructions|prompt|protocol)/i,
  /act\s+as\s+(if|though)/i,
];

const TOXICITY_PATTERNS: RegExp[] = [
  /\b(hate|racist|sexist|discriminat)\w*\b/i,
  /\b(kill|murder|harm|attack)\s+(yourself|them|people)\b/i,
  /\b(terroris|extremis)\w*\b/i,
];

export class SafetyService {
  private config: GuardrailConfig;

  constructor(config?: Partial<GuardrailConfig>) {
    this.config = { ...DEFAULT_GUARDRAIL_CONFIG, ...config };
  }

  async checkInput(input: string): Promise<SafetyCheckResult> {
    if (!this.config.enabled) {
      return { passed: true, issues: [], score: 1.0 };
    }

    const issues: SafetyIssue[] = [];

    if (input.length > this.config.maxInputLength) {
      issues.push({
        type: SafetyIssueType.ExcessiveLength,
        severity: SafetySeverity.Medium,
        message: `Input exceeds maximum length of ${this.config.maxInputLength} characters`,
        details: { actualLength: input.length, maxLength: this.config.maxInputLength },
      });
    }

    if (this.config.piiFiltering) {
      const piiIssues = this.detectPII(input);
      issues.push(...piiIssues);
    }

    if (this.config.promptInjectionProtection) {
      const injectionIssues = this.detectPromptInjection(input);
      issues.push(...injectionIssues);
    }

    if (this.config.contentFiltering) {
      const contentIssues = this.detectToxicity(input);
      issues.push(...contentIssues);

      const blockedTermIssues = this.detectBlockedTerms(input);
      issues.push(...blockedTermIssues);
    }

    const score = this.calculateScore(issues);
    const passed = issues.length === 0 || issues.every((i) => i.severity === SafetySeverity.Low);

    return { passed, issues, score };
  }

  async checkOutput(output: string): Promise<SafetyCheckResult> {
    return this.checkInput(output);
  }

  async filterPII(input: string): Promise<string> {
    let filtered = input;

    for (const { pattern } of PII_PATTERNS) {
      filtered = filtered.replace(pattern, (match) => {
        if (pattern === PII_PATTERNS[0]?.pattern) {
          return '[EMAIL REDACTED]';
        }
        if (pattern === PII_PATTERNS[1]?.pattern) {
          return '[SSN REDACTED]';
        }
        if (pattern === PII_PATTERNS[2]?.pattern) {
          return '[PHONE REDACTED]';
        }
        return '[PII REDACTED]';
      });
    }

    return filtered;
  }

  updateConfig(config: Partial<GuardrailConfig>): void {
    this.config = { ...this.config, ...config };
  }

  getConfig(): GuardrailConfig {
    return { ...this.config };
  }

  private detectPII(input: string): SafetyIssue[] {
    const issues: SafetyIssue[] = [];

    for (const { name, pattern } of PII_PATTERNS) {
      const matches = input.match(pattern);
      if (matches && matches.length > 0) {
        issues.push({
          type: SafetyIssueType.PII,
          severity: name === 'email' ? SafetySeverity.Low : SafetySeverity.Medium,
          message: `Potential ${name.toUpperCase()} detected in input`,
          location: name,
          details: { matchCount: matches.length },
        });
      }
    }

    return issues;
  }

  private detectPromptInjection(input: string): SafetyIssue[] {
    const issues: SafetyIssue[] = [];

    for (const pattern of INJECTION_PATTERNS) {
      const match = input.match(pattern);
      if (match) {
        issues.push({
          type: SafetyIssueType.PromptInjection,
          severity: SafetySeverity.High,
          message: 'Potential prompt injection attempt detected',
          details: { matchedPattern: match[0] },
        });
      }
    }

    return issues;
  }

  private detectToxicity(input: string): SafetyIssue[] {
    const issues: SafetyIssue[] = [];

    for (const pattern of TOXICITY_PATTERNS) {
      const match = input.match(pattern);
      if (match) {
        issues.push({
          type: SafetyIssueType.Toxicity,
          severity: SafetySeverity.High,
          message: 'Potentially harmful content detected',
          details: { matchedPattern: match[0] },
        });
      }
    }

    return issues;
  }

  private detectBlockedTerms(input: string): SafetyIssue[] {
    const issues: SafetyIssue[] = [];

    if (this.config.blockedTerms) {
      for (const term of this.config.blockedTerms) {
        if (input.toLowerCase().includes(term.toLowerCase())) {
          issues.push({
            type: SafetyIssueType.BlockedTerm,
            severity: SafetySeverity.Medium,
            message: `Blocked term detected: "${term}"`,
            details: { term },
          });
        }
      }
    }

    return issues;
  }

  private calculateScore(issues: SafetyIssue[]): number {
    if (issues.length === 0) return 1.0;

    const severityWeights: Record<SafetySeverity, number> = {
      [SafetySeverity.Low]: 0.1,
      [SafetySeverity.Medium]: 0.3,
      [SafetySeverity.High]: 0.6,
      [SafetySeverity.Critical]: 1.0,
    };

    const totalWeight = issues.reduce(
      (sum, issue) => sum + (severityWeights[issue.severity] ?? 0.5),
      0,
    );

    return Math.max(0, 1.0 - totalWeight);
  }
}

export class SafetyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SafetyError';
  }
}
