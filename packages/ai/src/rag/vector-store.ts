import { v4 as uuidv4 } from 'uuid';
import { Chunk, ScoredChunk } from '../types';

export interface VectorStoreConfig {
  type: VectorStoreType;
  connection?: Record<string, unknown>;
  dimensions?: number;
  indexName?: string;
}

export enum VectorStoreType {
  Memory = 'memory',
  Pinecone = 'pinecone',
  Pgvector = 'pgvector',
  Chroma = 'chroma',
}

export abstract class VectorStore {
  abstract readonly type: VectorStoreType;

  abstract upsertChunks(chunks: Chunk[]): Promise<void>;
  abstract query(vector: number[], topK: number, filter?: Record<string, unknown>): Promise<ScoredChunk[]>;
  abstract keywordSearch(query: string, topK: number, filter?: Record<string, unknown>): Promise<ScoredChunk[]>;
  abstract deleteChunksByDocument(documentId: string): Promise<void>;
  abstract getChunksByDocument(documentId: string): Promise<Chunk[]>;
  abstract clear(): Promise<void>;
  abstract getStats(): Promise<{ totalChunks: number; dimension: number }>;
}

export class MemoryVectorStore extends VectorStore {
  readonly type = VectorStoreType.Memory;
  private chunks: Map<string, Chunk> = new Map();
  private dimension: number;

  constructor(dimension = 1536) {
    super();
    this.dimension = dimension;
  }

  override async upsertChunks(chunks: Chunk[]): Promise<void> {
    for (const chunk of chunks) {
      this.chunks.set(chunk.id, chunk);
    }
  }

  override async query(
    vector: number[],
    topK: number,
    filter?: Record<string, unknown>,
  ): Promise<ScoredChunk[]> {
    const scored: ScoredChunk[] = [];

    for (const [, chunk] of this.chunks) {
      if (filter && !this.matchesFilter(chunk.metadata, filter)) continue;

      const score = this.cosineSimilarity(vector, chunk.embedding);
      scored.push({
        ...chunk,
        score,
        retrievalStrategy: 'semantic' as any,
      });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  }

  override async keywordSearch(
    query: string,
    topK: number,
    filter?: Record<string, unknown>,
  ): Promise<ScoredChunk[]> {
    const queryTerms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
    const scored: ScoredChunk[] = [];

    for (const [, chunk] of this.chunks) {
      if (filter && !this.matchesFilter(chunk.metadata, filter)) continue;

      const content = chunk.content.toLowerCase();
      let score = 0;

      for (const term of queryTerms) {
        const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
        const matches = content.match(regex);
        if (matches) {
          score += matches.length / (content.length / 100);
        }
      }

      if (score > 0) {
        scored.push({
          ...chunk,
          score,
          retrievalStrategy: 'keyword' as any,
        });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  }

  override async deleteChunksByDocument(documentId: string): Promise<void> {
    for (const [id, chunk] of this.chunks) {
      if (chunk.documentId === documentId) {
        this.chunks.delete(id);
      }
    }
  }

  override async getChunksByDocument(documentId: string): Promise<Chunk[]> {
    const chunks: Chunk[] = [];
    for (const [, chunk] of this.chunks) {
      if (chunk.documentId === documentId) {
        chunks.push(chunk);
      }
    }
    return chunks.sort((a, b) => a.index - b.index);
  }

  override async clear(): Promise<void> {
    this.chunks.clear();
  }

  override async getStats(): Promise<{ totalChunks: number; dimension: number }> {
    return {
      totalChunks: this.chunks.size,
      dimension: this.dimension,
    };
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += (a[i] ?? 0) * (b[i] ?? 0);
      normA += (a[i] ?? 0) * (a[i] ?? 0);
      normB += (b[i] ?? 0) * (b[i] ?? 0);
    }

    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    return denom === 0 ? 0 : dotProduct / denom;
  }

  private matchesFilter(
    metadata: Record<string, unknown>,
    filter: Record<string, unknown>,
  ): boolean {
    for (const [key, value] of Object.entries(filter)) {
      if (metadata[key] !== value) return false;
    }
    return true;
  }
}

export class VectorStoreFactory {
  static create(config: VectorStoreConfig): VectorStore {
    switch (config.type) {
      case VectorStoreType.Memory:
        return new MemoryVectorStore(config.dimensions ?? 1536);
      case VectorStoreType.Pinecone:
        throw new VectorStoreError('Pinecone support requires additional configuration. Use MemoryVectorStore or implement PineconeVectorStore.');
      case VectorStoreType.Pgvector:
        throw new VectorStoreError('pgvector support requires database connection. Use MemoryVectorStore or implement PgvectorStore.');
      case VectorStoreType.Chroma:
        throw new VectorStoreError('ChromaDB support requires Chroma client. Use MemoryVectorStore or implement ChromaStore.');
      default:
        throw new VectorStoreError(`Unsupported vector store type: ${config.type}`);
    }
  }
}

export class VectorStoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'VectorStoreError';
  }
}
