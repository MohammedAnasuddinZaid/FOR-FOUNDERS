import { z } from 'zod';

// ──────────────────────────────────────────────
// AI Provider Types
// ──────────────────────────────────────────────

export enum AIProviderType {
  OpenAI = 'openai',
  Claude = 'claude',
  Gemini = 'gemini',
  Local = 'local',
}

export enum ModelCapability {
  Chat = 'chat',
  Embedding = 'embedding',
  FunctionCalling = 'function_calling',
  Vision = 'vision',
  Streaming = 'streaming',
  CodeGeneration = 'code_generation',
}

export interface AIProviderConfig {
  type: AIProviderType;
  apiKey?: string;
  baseUrl?: string;
  organization?: string;
  defaultModel?: string;
  maxRetries?: number;
  timeout?: number;
  options?: Record<string, unknown>;
}

export interface ProviderHealthCheck {
  ok: boolean;
  latencyMs: number;
  model: string;
  error?: string;
}

// ──────────────────────────────────────────────
// Agent Types
// ──────────────────────────────────────────────

export enum AgentType {
  Recruiter = 'recruiter',
  Interviewer = 'interviewer',
  Resume = 'resume',
  HRAssistant = 'hr-assistant',
  Performance = 'performance',
  Learning = 'learning',
  Analytics = 'analytics',
  Orchestrator = 'orchestrator',
}

export enum AgentCapability {
  JobDescriptionGeneration = 'job_description_generation',
  ResumeAnalysis = 'resume_analysis',
  CandidateRanking = 'candidate_ranking',
  InterviewQuestionGeneration = 'interview_question_generation',
  OfferLetterDrafting = 'offer_letter_drafting',
  PolicyExplanation = 'policy_explanation',
  PerformanceReviewDrafting = 'performance_review_drafting',
  LearningPathRecommendation = 'learning_path_recommendation',
  FeedbackAnalysis = 'feedback_analysis',
  GeneralHRQA = 'general_hr_qa',
  AnalyticsReporting = 'analytics_reporting',
  EmployeeLookup = 'employee_lookup',
  DataVisualization = 'data_visualization',
  ComplianceCheck = 'compliance_check',
  SentimentAnalysis = 'sentiment_analysis',
}

export const AgentCapabilityMap: Record<AgentType, AgentCapability[]> = {
  [AgentType.Recruiter]: [
    AgentCapability.JobDescriptionGeneration,
    AgentCapability.CandidateRanking,
    AgentCapability.OfferLetterDrafting,
    AgentCapability.EmployeeLookup,
  ],
  [AgentType.Interviewer]: [
    AgentCapability.InterviewQuestionGeneration,
    AgentCapability.SentimentAnalysis,
  ],
  [AgentType.Resume]: [
    AgentCapability.ResumeAnalysis,
    AgentCapability.CandidateRanking,
  ],
  [AgentType.HRAssistant]: [
    AgentCapability.PolicyExplanation,
    AgentCapability.GeneralHRQA,
    AgentCapability.ComplianceCheck,
    AgentCapability.EmployeeLookup,
  ],
  [AgentType.Performance]: [
    AgentCapability.PerformanceReviewDrafting,
    AgentCapability.FeedbackAnalysis,
    AgentCapability.SentimentAnalysis,
  ],
  [AgentType.Learning]: [
    AgentCapability.LearningPathRecommendation,
  ],
  [AgentType.Analytics]: [
    AgentCapability.AnalyticsReporting,
    AgentCapability.DataVisualization,
  ],
  [AgentType.Orchestrator]: [
    AgentCapability.GeneralHRQA,
    AgentCapability.ComplianceCheck,
  ],
};

// ──────────────────────────────────────────────
// Conversation & Message Types
// ──────────────────────────────────────────────

export enum MessageRole {
  System = 'system',
  User = 'user',
  Assistant = 'assistant',
  Tool = 'tool',
  Function = 'function',
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  name?: string;
  toolCallId?: string;
  toolCalls?: ToolCall[];
  metadata?: Record<string, unknown>;
  createdAt: Date;
  tokens?: number;
}

export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
}

export interface ToolResult {
  toolCallId: string;
  name: string;
  content: string;
  success: boolean;
  error?: string;
}

export interface Conversation {
  id: string;
  agentType: AgentType;
  messages: Message[];
  metadata?: Record<string, unknown>;
  organizationId: string;
  userId?: string;
  sessionId?: string;
  createdAt: Date;
  updatedAt: Date;
  status: ConversationStatus;
}

export enum ConversationStatus {
  Active = 'active',
  Paused = 'paused',
  Archived = 'archived',
  Completed = 'completed',
}

export interface ChatRequest {
  conversationId?: string;
  agentType: AgentType;
  message: string;
  organizationId: string;
  userId?: string;
  sessionId?: string;
  stream?: boolean;
  attachments?: Attachment[];
  context?: Record<string, unknown>;
}

export interface ChatResponse {
  conversationId: string;
  message: string;
  agentType: AgentType;
  toolCalls?: ToolCall[];
  sources?: SourceReference[];
  confidence?: number;
  latencyMs: number;
  tokensUsed?: TokenUsage;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  url: string;
  size: number;
  content?: string;
}

export interface SourceReference {
  id: string;
  title: string;
  url?: string;
  relevance: number;
  snippet: string;
}

export interface TokenUsage {
  prompt: number;
  completion: number;
  total: number;
  cost?: number;
}

// ──────────────────────────────────────────────
// Agent Configuration
// ──────────────────────────────────────────────

export interface AgentConfig {
  type: AgentType;
  provider: AIProviderType;
  model: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  topP: number;
  frequencyPenalty: number;
  presencePenalty: number;
  tools: ToolDefinition[];
  memoryConfig: MemoryConfig;
  capabilities: AgentCapability[];
  maxRetries: number;
  timeout: number;
  streaming: boolean;
  guardrails: GuardrailConfig;
  rateLimit?: RateLimitConfig;
}

export interface GuardrailConfig {
  enabled: boolean;
  piiFiltering: boolean;
  contentFiltering: boolean;
  promptInjectionProtection: boolean;
  maxInputLength: number;
  allowedTopics?: string[];
  blockedTerms?: string[];
}

export interface RateLimitConfig {
  requestsPerMinute: number;
  tokensPerMinute: number;
  concurrentRequests: number;
}

// ──────────────────────────────────────────────
// Tool Types
// ──────────────────────────────────────────────

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: z.ZodObject<z.ZodRawShape>;
  handler: (params: Record<string, unknown>) => Promise<unknown>;
  enabled: boolean;
}

export interface ToolExecutionResult {
  toolName: string;
  params: Record<string, unknown>;
  result: unknown;
  durationMs: number;
  success: boolean;
  error?: string;
}

// ──────────────────────────────────────────────
// RAG Types
// ──────────────────────────────────────────────

export interface Document {
  id: string;
  content: string;
  metadata: DocumentMetadata;
  chunks?: Chunk[];
  embedding?: number[];
  createdAt: Date;
  updatedAt: Date;
}

export interface DocumentMetadata {
  title: string;
  source: string;
  type: DocumentType;
  organizationId: string;
  author?: string;
  version?: string;
  tags?: string[];
  category?: string;
  createdAt?: Date;
  updatedAt?: Date;
  [key: string]: unknown;
}

export enum DocumentType {
  Policy = 'policy',
  Resume = 'resume',
  JobDescription = 'job_description',
  OfferLetter = 'offer_letter',
  PerformanceReview = 'performance_review',
  LearningMaterial = 'learning_material',
  Feedback = 'feedback',
  Report = 'report',
  Email = 'email',
  General = 'general',
}

export interface Chunk {
  id: string;
  documentId: string;
  content: string;
  index: number;
  embedding: number[];
  metadata: Record<string, unknown>;
  tokenCount: number;
}

export interface Embedding {
  vector: number[];
  model: string;
  dimensions: number;
}

export interface RetrievalResult {
  chunks: ScoredChunk[];
  query: string;
  totalResults: number;
  latencyMs: number;
  strategy: RetrievalStrategy;
}

export interface ScoredChunk extends Chunk {
  score: number;
  retrievalStrategy: RetrievalStrategy;
}

export enum RetrievalStrategy {
  Semantic = 'semantic',
  Keyword = 'keyword',
  Hybrid = 'hybrid',
}

export interface ChunkingStrategy {
  type: ChunkingType;
  chunkSize: number;
  chunkOverlap: number;
  separators?: string[];
}

export enum ChunkingType {
  Recursive = 'recursive',
  Fixed = 'fixed',
  Semantic = 'semantic',
  Sentence = 'sentence',
}

// ──────────────────────────────────────────────
// Prompt Types
// ──────────────────────────────────────────────

export interface PromptTemplate {
  id: string;
  name: string;
  version: string;
  template: string;
  variables: PromptVariable[];
  description: string;
  agentType: AgentType;
  tags: string[];
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface PromptVariable {
  name: string;
  description: string;
  required: boolean;
  defaultValue?: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
}

export interface PromptVersion {
  id: string;
  promptId: string;
  version: string;
  template: string;
  variables: PromptVariable[];
  hash: string;
  createdBy: string;
  createdAt: Date;
  status: PromptVersionStatus;
  changelog?: string;
}

export enum PromptVersionStatus {
  Active = 'active',
  Draft = 'draft',
  Deprecated = 'deprecated',
  Archived = 'archived',
}

export interface PromptRegistry {
  prompts: Map<string, PromptTemplate>;
  versions: Map<string, PromptVersion[]>;
}

// ──────────────────────────────────────────────
// Memory Types
// ──────────────────────────────────────────────

export interface ConversationMemory {
  conversationId: string;
  messages: Message[];
  contextWindow: ContextWindow;
  summary?: string;
  metadata: Record<string, unknown>;
  expiresAt: Date;
}

export interface ContextWindow {
  currentSize: number;
  maxSize: number;
  strategy: ContextWindowStrategy;
  summary?: string;
}

export enum ContextWindowStrategy {
  SlidingWindow = 'sliding_window',
  Summarizing = 'summarizing',
  Hybrid = 'hybrid',
}

export interface OrganizationMemory {
  organizationId: string;
  knowledgeBase: KnowledgeBaseEntry[];
  patterns: PatternEntry[];
  preferences: Record<string, unknown>;
  analytics: OrganizationAnalytics;
}

export interface KnowledgeBaseEntry {
  id: string;
  key: string;
  value: string;
  category: string;
  source: string;
  confidence: number;
  lastAccessed: Date;
}

export interface PatternEntry {
  id: string;
  pattern: string;
  frequency: number;
  context: Record<string, unknown>;
  lastObserved: Date;
}

export interface OrganizationAnalytics {
  totalConversations: number;
  totalTokensUsed: number;
  averageConfidence: number;
  topQueries: string[];
  agentUsage: Record<AgentType, number>;
}

export interface MemoryConfig {
  type: MemoryType;
  maxTokens: number;
  ttl: number;
  strategy: ContextWindowStrategy;
  summarizeThreshold: number;
}

export enum MemoryType {
  ShortTerm = 'short_term',
  LongTerm = 'long_term',
  Ephemeral = 'ephemeral',
}

// ──────────────────────────────────────────────
// Evaluation Types
// ──────────────────────────────────────────────

export interface AIMetrics {
  responseTime: number;
  tokensUsed: number;
  cost: number;
  confidence: number;
  relevance: number;
  accuracy: number;
  completeness: number;
  hallucinationScore: number;
  toxicityScore: number;
}

export interface ConfidenceScore {
  overall: number;
  factualAccuracy: number;
  relevanceToQuery: number;
  completeness: number;
  sourceQuality: number;
  reasoning: ConfidenceReasoning;
}

export interface ConfidenceReasoning {
  supportingSources: number;
  contradictoryInformation: boolean;
  uncertaintyExpressed: boolean;
  specificityLevel: 'high' | 'medium' | 'low';
}

export interface EvaluationResult {
  id: string;
  conversationId: string;
  messageId: string;
  metrics: AIMetrics;
  confidence: ConfidenceScore;
  feedback?: UserFeedback;
  createdAt: Date;
}

export interface UserFeedback {
  rating: number;
  comment?: string;
  categories?: FeedbackCategory[];
  helpful: boolean;
}

export enum FeedbackCategory {
  Accurate = 'accurate',
  Helpful = 'helpful',
  Timely = 'timely',
  Clear = 'clear',
  Irrelevant = 'irrelevant',
  Inaccurate = 'inaccurate',
  Confusing = 'confusing',
  TooLong = 'too_long',
  TooShort = 'too_short',
}

// ──────────────────────────────────────────────
// Safety Types
// ──────────────────────────────────────────────

export interface SafetyCheckResult {
  passed: boolean;
  issues: SafetyIssue[];
  score: number;
}

export interface SafetyIssue {
  type: SafetyIssueType;
  severity: SafetySeverity;
  message: string;
  location?: string;
  details?: Record<string, unknown>;
}

export enum SafetyIssueType {
  PII = 'pii',
  Toxicity = 'toxicity',
  PromptInjection = 'prompt_injection',
  BlockedTopic = 'blocked_topic',
  BlockedTerm = 'blocked_term',
  ExcessiveLength = 'excessive_length',
  PolicyViolation = 'policy_violation',
}

export enum SafetySeverity {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
  Critical = 'critical',
}

// ──────────────────────────────────────────────
// Orchestrator Types
// ──────────────────────────────────────────────

export interface OrchestratorRequest {
  message: string;
  organizationId: string;
  userId?: string;
  sessionId?: string;
  context?: Record<string, unknown>;
  stream?: boolean;
}

export interface OrchestratorResponse {
  agentType: AgentType;
  response: string;
  confidence: number;
  reasoning: string;
  alternativeAgents?: AlternativeAgent[];
  executionPlan?: ExecutionStep[];
  latencyMs: number;
}

export interface AlternativeAgent {
  agentType: AgentType;
  confidence: number;
  reason: string;
}

export interface ExecutionStep {
  agentType: AgentType;
  action: string;
  params: Record<string, unknown>;
  expectedOutcome: string;
}

export interface IntentAnalysis {
  primaryIntent: string;
  confidence: number;
  requiredCapabilities: AgentCapability[];
  suggestedAgent: AgentType;
  entities: ExtractedEntity[];
  sentiment: SentimentResult;
}

export interface ExtractedEntity {
  type: EntityType;
  value: string;
  confidence: number;
  position?: { start: number; end: number };
}

export enum EntityType {
  Employee = 'employee',
  Candidate = 'candidate',
  Department = 'department',
  Policy = 'policy',
  Date = 'date',
  Amount = 'amount',
  Skill = 'skill',
  Position = 'position',
}

export interface SentimentResult {
  score: number;
  label: SentimentLabel;
  aspects: SentimentAspect[];
}

export enum SentimentLabel {
  Positive = 'positive',
  Negative = 'negative',
  Neutral = 'neutral',
  Mixed = 'mixed',
}

export interface SentimentAspect {
  aspect: string;
  score: number;
  label: SentimentLabel;
}

// ──────────────────────────────────────────────
// Logging Type
// ──────────────────────────────────────────────

export interface AuditLogEntry {
  id: string;
  timestamp: Date;
  agentType: AgentType;
  action: string;
  userId?: string;
  organizationId: string;
  conversationId?: string;
  request: Record<string, unknown>;
  response: Record<string, unknown>;
  durationMs: number;
  tokensUsed?: number;
  success: boolean;
  error?: string;
  ip?: string;
  userAgent?: string;
}

// ──────────────────────────────────────────────
// Zod Schemas
// ──────────────────────────────────────────────

export const MessageSchema = z.object({
  id: z.string().uuid(),
  role: z.nativeEnum(MessageRole),
  content: z.string(),
  name: z.string().optional(),
  toolCallId: z.string().optional(),
  toolCalls: z.array(z.object({
    id: z.string(),
    name: z.string(),
    arguments: z.record(z.unknown()),
  })).optional(),
  metadata: z.record(z.unknown()).optional(),
  createdAt: z.date(),
  tokens: z.number().optional(),
});

export const AgentConfigSchema = z.object({
  type: z.nativeEnum(AgentType),
  provider: z.nativeEnum(AIProviderType),
  model: z.string(),
  systemPrompt: z.string(),
  temperature: z.number().min(0).max(2),
  maxTokens: z.number().positive(),
  topP: z.number().min(0).max(1),
  frequencyPenalty: z.number().min(-2).max(2),
  presencePenalty: z.number().min(-2).max(2),
  tools: z.array(z.object({
    name: z.string(),
    description: z.string(),
    parameters: z.any(),
    handler: z.any(),
    enabled: z.boolean(),
  })),
  memoryConfig: z.object({
    type: z.nativeEnum(MemoryType),
    maxTokens: z.number().positive(),
    ttl: z.number().positive(),
    strategy: z.nativeEnum(ContextWindowStrategy),
    summarizeThreshold: z.number().positive(),
  }),
  capabilities: z.array(z.nativeEnum(AgentCapability)),
  maxRetries: z.number().min(0),
  timeout: z.number().positive(),
  streaming: z.boolean(),
  guardrails: z.object({
    enabled: z.boolean(),
    piiFiltering: z.boolean(),
    contentFiltering: z.boolean(),
    promptInjectionProtection: z.boolean(),
    maxInputLength: z.number().positive(),
    allowedTopics: z.array(z.string()).optional(),
    blockedTerms: z.array(z.string()).optional(),
  }),
  rateLimit: z.object({
    requestsPerMinute: z.number().positive(),
    tokensPerMinute: z.number().positive(),
    concurrentRequests: z.number().positive(),
  }).optional(),
});

export const ChatRequestSchema = z.object({
  conversationId: z.string().uuid().optional(),
  agentType: z.nativeEnum(AgentType),
  message: z.string().min(1).max(100000),
  organizationId: z.string(),
  userId: z.string().optional(),
  sessionId: z.string().optional(),
  stream: z.boolean().optional(),
  attachments: z.array(z.object({
    id: z.string(),
    name: z.string(),
    type: z.string(),
    url: z.string(),
    size: z.number(),
    content: z.string().optional(),
  })).optional(),
  context: z.record(z.unknown()).optional(),
});

export const PromptTemplateSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  version: z.string(),
  template: z.string(),
  variables: z.array(z.object({
    name: z.string(),
    description: z.string(),
    required: z.boolean(),
    defaultValue: z.string().optional(),
    type: z.enum(['string', 'number', 'boolean', 'array', 'object']),
  })),
  description: z.string(),
  agentType: z.nativeEnum(AgentType),
  tags: z.array(z.string()),
  metadata: z.record(z.unknown()),
  createdAt: z.date(),
  updatedAt: z.date(),
});
