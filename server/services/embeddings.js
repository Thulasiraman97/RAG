import { pipeline } from '@xenova/transformers';
import { Embeddings } from '@langchain/core/embeddings';
import { config } from '../config.js';

export class XenovaEmbeddings extends Embeddings {
  constructor(modelName = config.embeddingModel) {
    super({});
    this.modelName = modelName;
    this.pipe = null;
  }

  async getPipeline() {
    if (!this.pipe) {
      console.log(`[XenovaEmbeddings] Loading local transformer model: ${this.modelName}...`);
      this.pipe = await pipeline('feature-extraction', this.modelName);
      console.log(`[XenovaEmbeddings] Model ${this.modelName} loaded successfully!`);
    }
    return this.pipe;
  }

  async embedDocuments(documents) {
    const pipe = await this.getPipeline();
    const embeddings = [];
    for (const doc of documents) {
      const output = await pipe(doc, { pooling: 'mean', normalize: true });
      embeddings.push(Array.from(output.data));
    }
    return embeddings;
  }

  async embedQuery(text) {
    const pipe = await this.getPipeline();
    const output = await pipe(text, { pooling: 'mean', normalize: true });
    return Array.from(output.data);
  }
}

export const xenovaEmbeddings = new XenovaEmbeddings();
