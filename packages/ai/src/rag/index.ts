import { v4 as uuidv4 } from 'uuid';
import {
  Document,
  Chunk,
  ChunkingStrategy,
  ChunkingType,
  RetrievalResult,
  RetrievalStrategy,
  ScoredChunk,
  DocumentType,
} from '../types';
import { EmbeddingService } from './embeddings';
import { VectorStore } from './vector-store';
import { RetrieverService } from './retriever';

export class RAGSystem {
  private embeddingService: EmbeddingService;
  private vectorStore: VectorStore;
  private retriever: RetrieverService;
  private defaultChunkingStrategy: ChunkingStrategy;

  constructor(
    embeddingService: EmbeddingService,
    vectorStore: VectorStore,
    retriever: RetrieverService,
    chunkingStrategy?: ChunkingStrategy,
  ) {
    this.embeddingService = embeddingService;
    this.vectorStore = vectorStore;
    this.retriever = retriever;
    this.defaultChunkingStrategy = chunkingStrategy ?? {
      type: ChunkingType.Recursive,
      chunkSize: 1000,
      chunkOverlap: 200,
      separators: ['\n\n', '\n', '.', ' ', ''],
    };
  }

  async indexDocument(
    content: string,
    metadata: {
      title: string;
      source: string;
      type: DocumentType;
      organizationId: string;
      [key: string]: unknown;
    },
    strategy?: ChunkingStrategy,
  ): Promise<Document> {
    const document: Document = {
      id: uuidv4(),
      content,
      metadata: {
        ...metadata,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const chunks = await this.chunkDocument(content, strategy ?? this.defaultChunkingStrategy);
    const chunkEmbeddings = await this.embeddingService.embedBatch(
      chunks.map((c) => c.content),
    );

    document.chunks = chunks.map((chunk, index) => ({
      id: uuidv4(),
      documentId: document.id,
      content: chunk.content,
      index,
      embedding: chunkEmbeddings[index] ?? [],
      metadata: { ...metadata, chunkIndex: index },
      tokenCount: Math.ceil(chunk.content.length / 4),
    }));

    await this.vectorStore.upsertChunks(document.chunks);

    return document;
  }

  async search(
    query: string,
    options: {
      organizationId?: string;
      topK?: number;
      strategy?: RetrievalStrategy;
      minScore?: number;
      filter?: Record<string, unknown>;
    } = {},
  ): Promise<RetrievalResult> {
    const startTime = Date.now();
    const topK = options.topK ?? 10;
    const strategy = options.strategy ?? RetrievalStrategy.Hybrid;

    let results: ScoredChunk[];

    switch (strategy) {
      case RetrievalStrategy.Semantic:
        results = await this.retriever.semanticSearch(query, topK, options.filter);
        break;
      case RetrievalStrategy.Keyword:
        results = await this.retriever.keywordSearch(query, topK, options.filter);
        break;
      case RetrievalStrategy.Hybrid:
      default:
        results = await this.retriever.hybridSearch(query, topK, options.filter);
        break;
    }

    if (options.minScore) {
      results = results.filter((r) => r.score >= (options.minScore ?? 0));
    }

    if (options.organizationId) {
      results = results.filter(
        (r) => r.metadata?.organizationId === options.organizationId,
      );
    }

    const reranked = await this.retriever.rerank(results, query);

    return {
      chunks: reranked,
      query,
      totalResults: reranked.length,
      latencyMs: Date.now() - startTime,
      strategy,
    };
  }

  async retrieveContext(
    query: string,
    options: {
      organizationId?: string;
      maxTokens?: number;
      strategy?: RetrievalStrategy;
    } = {},
  ): Promise<string> {
    const maxTokens = options.maxTokens ?? 3000;
    const result = await this.search(query, {
      organizationId: options.organizationId,
      topK: 20,
      strategy: options.strategy,
      minScore: 0.5,
    });

    return this.assembleContext(result.chunks, maxTokens);
  }

  async deleteDocument(documentId: string): Promise<void> {
    await this.vectorStore.deleteChunksByDocument(documentId);
  }

  async getDocument(documentId: string): Promise<Document | null> {
    const chunks = await this.vectorStore.getChunksByDocument(documentId);
    if (chunks.length === 0) return null;

    return {
      id: documentId,
      content: chunks.map((c) => c.content).join('\n'),
      metadata: chunks[0]?.metadata as Document['metadata'],
      chunks,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  private async chunkDocument(
    content: string,
    strategy: ChunkingStrategy,
  ): Promise<Array<{ content: string; index: number }>> {
    switch (strategy.type) {
      case ChunkingType.Recursive:
        return this.recursiveChunk(content, strategy);
      case ChunkingType.Fixed:
        return this.fixedSizeChunk(content, strategy);
      case ChunkingType.Sentence:
        return this.sentenceChunk(content, strategy);
      case ChunkingType.Semantic:
        return this.semanticChunk(content, strategy);
      default:
        return this.recursiveChunk(content, strategy);
    }
  }

  private recursiveChunk(
    content: string,
    strategy: ChunkingStrategy,
  ): Array<{ content: string; index: number }> {
    const chunks: Array<{ content: string; index: number }> = [];
    const separators = strategy.separators ?? ['\n\n', '\n', '.', ' ', ''];
    const chunkSize = strategy.chunkSize;
    const overlap = strategy.chunkOverlap;

    let currentIndex = 0;

    while (currentIndex < content.length) {
      let endIndex = Math.min(currentIndex + chunkSize, content.length);

      if (endIndex < content.length) {
        let found = false;
        for (const sep of separators) {
          const sepIndex = content.lastIndexOf(sep, endIndex);
          if (sepIndex > currentIndex) {
            endIndex = sepIndex + sep.length;
            found = true;
            break;
          }
        }

        if (!found) {
          endIndex = currentIndex + chunkSize;
        }
      }

      chunks.push({
        content: content.slice(currentIndex, endIndex).trim(),
        index: chunks.length,
      });

      currentIndex = endIndex - overlap;
    }

    return chunks.filter((c) => c.content.length > 0);
  }

  private fixedSizeChunk(
    content: string,
    strategy: ChunkingStrategy,
  ): Array<{ content: string; index: number }> {
    const chunks: Array<{ content: string; index: number }> = [];
    const chunkSize = strategy.chunkSize;
    const overlap = strategy.chunkOverlap;
    const step = chunkSize - overlap;

    for (let i = 0; i < content.length; i += step) {
      const chunk = content.slice(i, i + chunkSize);
      if (chunk.trim().length > 0) {
        chunks.push({ content: chunk.trim(), index: chunks.length });
      }
    }

    return chunks;
  }

  private sentenceChunk(
    content: string,
    strategy: ChunkingStrategy,
  ): Array<{ content: string; index: number }> {
    const sentenceEndings = /[.!?]+/g;
    const sentences = content
      .split(sentenceEndings)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const chunks: Array<{ content: string; index: number }> = [];
    let currentChunk = '';
    let maxLength = strategy.chunkSize;

    for (const sentence of sentences) {
      if ((currentChunk + ' ' + sentence).length > maxLength && currentChunk.length > 0) {
        chunks.push({ content: currentChunk.trim(), index: chunks.length });
        currentChunk = sentence;
      } else {
        currentChunk += (currentChunk ? ' ' : '') + sentence;
      }
    }

    if (currentChunk.trim().length > 0) {
      chunks.push({ content: currentChunk.trim(), index: chunks.length });
    }

    return chunks;
  }

  private async semanticChunk(
    content: string,
    strategy: ChunkingStrategy,
  ): Promise<Array<{ content: string; index: number }>> {
    const initialChunks = this.recursiveChunk(content, {
      ...strategy,
      type: ChunkingType.Recursive,
      chunkSize: Math.min(strategy.chunkSize, 500),
    });

    const mergedChunks: Array<{ content: string; index: number }> = [];
    let currentMerge = initialChunks[0]?.content ?? '';

    for (let i = 1; i < initialChunks.length; i++) {
      const candidate = currentMerge + '\n' + (initialChunks[i]?.content ?? '');
      if (candidate.length <= strategy.chunkSize) {
        currentMerge = candidate;
      } else {
        mergedChunks.push({ content: currentMerge, index: mergedChunks.length });
        currentMerge = initialChunks[i]?.content ?? '';
      }
    }

    if (currentMerge.trim().length > 0) {
      mergedChunks.push({ content: currentMerge.trim(), index: mergedChunks.length });
    }

    return mergedChunks;
  }

  private assembleContext(chunks: ScoredChunk[], maxTokens: number): string {
    let totalTokens = 0;
    const parts: string[] = [];

    for (const chunk of chunks) {
      const tokens = Math.ceil(chunk.content.length / 4);
      if (totalTokens + tokens > maxTokens) break;

      parts.push(chunk.content);
      totalTokens += tokens;
    }

    return parts.join('\n\n---\n\n');
  }
}

export * from './embeddings';
export * from './vector-store';
export * from './retriever';
