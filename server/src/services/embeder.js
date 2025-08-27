import { pipeline } from "@xenova/transformers";

let embedder = null;

export async function getEmbedder() {
  if (!embedder) {
    console.log("⏳ Loading embedding model (this may take a minute)...");
    embedder = await pipeline("feature-extraction", "Xenova/multi-qa-mpnet-base-dot-v1");
    console.log("✅ Model loaded");
  }
  return embedder;
}

export async function generateEmbedding(text) {
  const model = await getEmbedder();
  const output = await model(text, { pooling: "mean", normalize: true });
  return Array.from(output.data);
}
