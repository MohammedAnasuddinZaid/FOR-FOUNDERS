import { ScoredChunk, RetrievalStrategy } from '../types';
import { EmbeddingService } from './embeddings';
import { VectorStore } from './vector-store';

export interface RetrievalConfig {
  topK: number;
  minScore: number;
  alpha: number;
  rerankingEnabled: boolean;
}

export const DEFAULT_RETRIEVAL_CONFIG: RetrievalConfig = {
  topK: 10,
  minScore: 0.3,
  alpha: 0.7,
  rerankingEnabled: true,
};

export class RetrieverService {
  private vectorStore: VectorStore;
  private embeddingService: EmbeddingService;
  private config: RetrievalConfig;

  constructor(
    vectorStore: VectorStore,
    embeddingService: EmbeddingService,
    config?: Partial<RetrievalConfig>,
  ) {
    this.vectorStore = vectorStore;
    this.embeddingService = embeddingService;
    this.config = { ...DEFAULT_RETRIEVAL_CONFIG, ...config };
  }

  async semanticSearch(
    query: string,
    topK?: number,
    filter?: Record<string, unknown>,
  ): Promise<ScoredChunk[]> {
    const embedding = await this.embeddingService.embed(query);
    const results = await this.vectorStore.query(
      embedding.vector,
      topK ?? this.config.topK,
      filter,
    );

    return results.map((r) => ({
      ...r,
      retrievalStrategy: RetrievalStrategy.Semantic,
    }));
  }

  async keywordSearch(
    query: string,
    topK?: number,
    filter?: Record<string, unknown>,
  ): Promise<ScoredChunk[]> {
    const results = await this.vectorStore.keywordSearch(
      query,
      topK ?? this.config.topK,
      filter,
    );

    return results.map((r) => ({
      ...r,
      retrievalStrategy: RetrievalStrategy.Keyword,
    }));
  }

  async hybridSearch(
    query: string,
    topK?: number,
    filter?: Record<string, unknown>,
  ): Promise<ScoredChunk[]> {
    const [semanticResults, keywordResults] = await Promise.all([
      this.semanticSearch(query, topK, filter),
      this.keywordSearch(query, topK, filter),
    ]);

    const merged = this.mergeHybridResults(semanticResults, keywordResults);
    return this.normalizeScores(merged).slice(0, topK ?? this.config.topK);
  }

  async rerank(
    chunks: ScoredChunk[],
    query: string,
  ): Promise<ScoredChunk[]> {
    if (!this.config.rerankingEnabled || chunks.length <= 1) {
      return chunks;
    }

    const reranked = [...chunks];

    for (const chunk of reranked) {
      const relevanceScore = this.calculateRelevance(chunk.content, query);
      chunk.score = (chunk.score + relevanceScore) / 2;
    }

    reranked.sort((a, b) => b.score - a.score);
    return reranked;
  }

  updateConfig(config: Partial<RetrievalConfig>): void {
    this.config = { ...this.config, ...config };
  }

  getConfig(): RetrievalConfig {
    return { ...this.config };
  }

  private mergeHybridResults(
    semantic: ScoredChunk[],
    keyword: ScoredChunk[],
  ): ScoredChunk[] {
    const mergedMap = new Map<string, ScoredChunk>();

    for (const result of semantic) {
      const normalizedScore = this.normalizeScore(
        result.score,
        semantic,
      );
      result.score = normalizedScore * this.config.alpha;
      mergedMap.set(result.id, result);
    }

    for (const result of keyword) {
      const normalizedScore = this.normalizeScore(
        result.score,
        keyword,
      );
      const existing = mergedMap.get(result.id);

      if (existing) {
        existing.score += normalizedScore * (1 - this.config.alpha);
      } else {
        result.score = normalizedScore * (1 - this.config.alpha);
        mergedMap.set(result.id, result);
      }
    }

    return Array.from(mergedMap.values());
  }

  private normalizeScores(chunks: ScoredChunk[]): ScoredChunk[] {
    if (chunks.length === 0) return chunks;

    const maxScore = Math.max(...chunks.map((c) => c.score));
    if (maxScore === 0) return chunks;

    return chunks.map((c) => ({
      ...c,
      score: c.score / maxScore,
    }));
  }

  private normalizeScore(score: number, allScores: ScoredChunk[]): number {
    if (allScores.length === 0) return 0;
    const max = Math.max(...allScores.map((s) => s.score));
    const min = Math.min(...allScores.map((s) => s.score));
    if (max === min) return 0.5;
    return (score - min) / (max - min);
  }

  private calculateRelevance(chunk: string, query: string): number {
    const queryTerms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
    const chunkLower = chunk.toLowerCase();

    let termMatches = 0;
    let totalTerms = 0;

    for (const term of queryTerms) {
      const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      const matches = chunkLower.match(regex);
      if (matches) {
        termMatches += matches.length;
      }
      totalTerms++;
    }

    const tf = totalTerms > 0 ? termMatches / totalTerms : 0;
    const positionScore = chunkLower.indexOf(queryTerms[0] ?? '') >= 0 ? 0.3 : 0;

    return Math.min(tf + positionScore, 1.0);
  }
}

export class RetrieverError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RetrieverError';
  }
}
