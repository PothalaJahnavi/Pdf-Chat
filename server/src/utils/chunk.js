// chunkSize: max characters in each chunk (default 1000 ≈ ~300 tokens).
// overlap: how much to "repeat" between chunks (default 200).
// Overlap ensures context continuity so important info that straddles two chunks isn't lost.
// chunking is the foundation of Retrieval-Augmented Generation (RAG).
export function chunkText(text, chunkSize = 500, overLap = 100) {
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    // take chunk
    const end = Math.min(start + chunkSize, text.length);
    const chunk = text.slice(start, end).trim();
    if (chunk.length > 0) {
      chunks.push(chunk);
    }
    start += chunkSize - overLap;
  }
  if (chunks.length > 5000) {
    throw new Error("PDF too large, please split it.");
  }
  console.log("chunks", chunks.length);
  return chunks;
}
