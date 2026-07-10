import { v4 as uuidv4 } from 'uuid';
import {
  AIMetrics,
  ConfidenceScore,
  ConfidenceReasoning,
  EvaluationResult,
  UserFeedback,
  FeedbackCategory,
  Message,
} from '../types';

export class EvaluationService {
  private evaluations: Map<string, EvaluationResult> = new Map();
  private feedbackStore: Map<string, UserFeedback[]> = new Map();

  async evaluateResponse(params: {
    conversationId: string;
    messageId: string;
    query: string;
    response: string;
    responseTime: number;
    tokensUsed: number;
    sources?: Array<{ title: string; relevance: number }>;
  }): Promise<EvaluationResult> {
    const metrics = await this.calculateMetrics(params);
    const confidence = this.calculateConfidence(params, metrics);
    const hallucinationScore = await this.detectHallucinations(
      params.response,
      params.sources,
    );
    const relevanceScore = await this.measureRelevance(
      params.query,
      params.response,
    );

    const evaluation: EvaluationResult = {
      id: uuidv4(),
      conversationId: params.conversationId,
      messageId: params.messageId,
      metrics: {
        ...metrics,
        hallucinationScore,
        relevance: relevanceScore,
        toxicityScore: 0,
      },
      confidence,
      createdAt: new Date(),
    };

    this.evaluations.set(evaluation.id, evaluation);

    return evaluation;
  }

  async collectFeedback(
    conversationId: string,
    messageId: string,
    feedback: UserFeedback,
  ): Promise<void> {
    const key = `${conversationId}:${messageId}`;
    const existing = this.feedbackStore.get(key) ?? [];
    existing.push(feedback);
    this.feedbackStore.set(key, existing);

    const evaluation = Array.from(this.evaluations.values()).find(
      (e) => e.conversationId === conversationId && e.messageId === messageId,
    );

    if (evaluation) {
      evaluation.feedback = feedback;
    }
  }

  async getEvaluation(id: string): Promise<EvaluationResult | null> {
    return this.evaluations.get(id) ?? null;
  }

  async getConversationEvaluations(
    conversationId: string,
  ): Promise<EvaluationResult[]> {
    return Array.from(this.evaluations.values()).filter(
      (e) => e.conversationId === conversationId,
    );
  }

  async getAggregateMetrics(
    conversationIds?: string[],
  ): Promise<{
    averageMetrics: Partial<AIMetrics>;
    totalEvaluations: number;
    averageConfidence: number;
    averageRating: number;
  }> {
    let evaluations = Array.from(this.evaluations.values());

    if (conversationIds) {
      evaluations = evaluations.filter((e) =>
        conversationIds.includes(e.conversationId),
      );
    }

    if (evaluations.length === 0) {
      return {
        averageMetrics: {},
        totalEvaluations: 0,
        averageConfidence: 0,
        averageRating: 0,
      };
    }

    const totalMetrics: AIMetrics = evaluations.reduce(
      (acc, e) => ({
        responseTime: acc.responseTime + e.metrics.responseTime,
        tokensUsed: acc.tokensUsed + e.metrics.tokensUsed,
        cost: acc.cost + e.metrics.cost,
        confidence: acc.confidence + e.metrics.confidence,
        relevance: acc.relevance + e.metrics.relevance,
        accuracy: acc.accuracy + e.metrics.accuracy,
        completeness: acc.completeness + e.metrics.completeness,
        hallucinationScore: acc.hallucinationScore + e.metrics.hallucinationScore,
        toxicityScore: acc.toxicityScore + e.metrics.toxicityScore,
      }),
      {
        responseTime: 0,
        tokensUsed: 0,
        cost: 0,
        confidence: 0,
        relevance: 0,
        accuracy: 0,
        completeness: 0,
        hallucinationScore: 0,
        toxicityScore: 0,
      },
    );

    const count = evaluations.length;
    const ratings = evaluations
      .filter((e) => e.feedback)
      .map((e) => e.feedback!.rating);

    return {
      averageMetrics: {
        responseTime: totalMetrics.responseTime / count,
        tokensUsed: totalMetrics.tokensUsed / count,
        cost: totalMetrics.cost / count,
        confidence: totalMetrics.confidence / count,
        relevance: totalMetrics.relevance / count,
        accuracy: totalMetrics.accuracy / count,
        completeness: totalMetrics.completeness / count,
        hallucinationScore: totalMetrics.hallucinationScore / count,
        toxicityScore: totalMetrics.toxicityScore / count,
      },
      totalEvaluations: count,
      averageConfidence:
        evaluations.reduce((sum, e) => sum + e.confidence.overall, 0) / count,
      averageRating:
        ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
          : 0,
    };
  }

  async detectHallucinations(
    response: string,
    sources?: Array<{ title: string; relevance: number }>,
  ): Promise<number> {
    if (!sources || sources.length === 0) {
      return 0.5;
    }

    const avgRelevance =
      sources.reduce((sum, s) => sum + s.relevance, 0) / sources.length;
    const hasSources = sources.length > 0;

    if (!hasSources) return 0.5;
    if (avgRelevance > 0.8) return 0.1;
    if (avgRelevance > 0.5) return 0.3;

    return 0.6;
  }

  async measureRelevance(query: string, response: string): Promise<number> {
    const queryTerms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 3);
    const responseLower = response.toLowerCase();

    let matchCount = 0;
    for (const term of queryTerms) {
      if (responseLower.includes(term)) {
        matchCount++;
      }
    }

    return queryTerms.length > 0 ? matchCount / queryTerms.length : 0.5;
  }

  async checkCitations(
    response: string,
    sources: Array<{ title: string; content: string }>,
  ): Promise<number> {
    if (sources.length === 0) return 0;

    let verifiedClaims = 0;
    let totalClaims = 0;

    const sentences = response.split(/[.!?]+/).filter((s) => s.trim().length > 0);

    for (const sentence of sentences) {
      totalClaims++;

      for (const source of sources) {
        const sentenceWords = sentence.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
        const sourceWords = source.content.toLowerCase();

        const matchRatio =
          sentenceWords.filter((w) => sourceWords.includes(w)).length /
          sentenceWords.length;

        if (matchRatio > 0.6) {
          verifiedClaims++;
          break;
        }
      }
    }

    return totalClaims > 0 ? verifiedClaims / totalClaims : 0;
  }

  reset(): void {
    this.evaluations.clear();
    this.feedbackStore.clear();
  }

  private async calculateMetrics(params: {
    responseTime: number;
    tokensUsed: number;
    query: string;
    response: string;
  }): Promise<AIMetrics> {
    const estimatedCost = (params.tokensUsed / 1000) * 0.01;

    return {
      responseTime: params.responseTime,
      tokensUsed: params.tokensUsed,
      cost: estimatedCost,
      confidence: 0,
      relevance: 0,
      accuracy: 0.7,
      completeness: this.measureCompleteness(params.response),
      hallucinationScore: 0,
      toxicityScore: 0,
    };
  }

  private calculateConfidence(
    params: {
      query: string;
      response: string;
      responseTime: number;
      sources?: Array<{ title: string; relevance: number }>;
    },
    metrics: AIMetrics,
  ): ConfidenceScore {
    const hasSources = params.sources && params.sources.length > 0;
    const sourceQuality = hasSources
      ? (params.sources!.reduce((sum, s) => sum + s.relevance, 0) /
          params.sources!.length)
      : 0;

    const specificity = this.measureSpecificity(params.response);

    const factualAccuracy = hasSources
      ? 0.5 + sourceQuality * 0.4
      : 0.5;

    const reasoning: ConfidenceReasoning = {
      supportingSources: params.sources?.length ?? 0,
      contradictoryInformation: false,
      uncertaintyExpressed: params.response.includes('not sure') ||
        params.response.includes('might') ||
        params.response.includes('possibly'),
      specificityLevel: specificity,
    };

    const relevance = this.calculateRelevanceScore(params.query, params.response);
    const completeness = metrics.completeness;

    const overall =
      factualAccuracy * 0.35 +
      relevance * 0.25 +
      completeness * 0.2 +
      (1 - metrics.hallucinationScore) * 0.1 +
      (params.responseTime < 5000 ? 0.1 : 0);

    return {
      overall: Math.min(overall, 1.0),
      factualAccuracy,
      relevanceToQuery: relevance,
      completeness,
      sourceQuality,
      reasoning,
    };
  }

  private measureCompleteness(response: string): number {
    const paragraphs = response.split('\n\n').filter((p) => p.trim().length > 0);
    const sentences = response.split(/[.!?]+/).filter((s) => s.trim().length > 0);

    if (sentences.length <= 1) return 0.3;
    if (sentences.length <= 3) return 0.5;
    if (paragraphs.length >= 3 && sentences.length >= 6) return 0.9;
    if (paragraphs.length >= 2 && sentences.length >= 4) return 0.7;

    return 0.5;
  }

  private measureSpecificity(response: string): 'high' | 'medium' | 'low' {
    const hasNumbers = /\d+/.test(response);
    const hasDates = /\b(January|February|March|April|May|June|July|August|September|October|November|December)\b|\d{4}\b/.test(response);
    const hasExamples = /(for example|for instance|such as|like|specifically)/i.test(response);

    if (hasNumbers && hasDates && hasExamples) return 'high';
    if ((hasNumbers || hasDates) && hasExamples) return 'medium';
    return 'low';
  }

  private calculateRelevanceScore(query: string, response: string): number {
    const queryWords = query.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
    const responseLower = response.toLowerCase();

    if (queryWords.length === 0) return 0.5;

    const matchedTerms = queryWords.filter((w) => responseLower.includes(w));
    return matchedTerms.length / queryWords.length;
  }
}

export class EvaluationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EvaluationError';
  }
}
