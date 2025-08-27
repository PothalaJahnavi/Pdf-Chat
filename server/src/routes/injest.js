import { Router } from "express";
import multer from "multer";
import { pineConeIndex } from "../services/pinecone.js";
import { chunkText } from "../utils/chunk.js";
import { v4 as uuidv4 } from "uuid";
import { generateEmbedding } from "../services/embeder.js";

export const ingestRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB max
});

ingestRouter.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    if (!req.file.mimetype.includes("pdf")) {
      return res.status(400).json({ error: "Only PDF files are supported" });
    }

    console.log("📄 Upload received, starting processing...");

    const docId = uuidv4();
    const pdfParse = (await import("pdf-parse")).default;
    const pdf = await pdfParse(req.file.buffer);
    const text = pdf.text || "";

    // Split into chunks
    const rawChunks = chunkText(text);
    console.log(`Document split into ${rawChunks.length} chunks`);

    const embeddings = [];
    const BATCH = 10;

    for (let i = 0; i < rawChunks.length; i += BATCH) {
      const batch = rawChunks.slice(i, i + BATCH);
      console.log(
        `⚡ Processing batch ${i / BATCH + 1}: ${batch.length} chunks`
      );

      try {
        for (const textChunk of batch) {
          const vector = await generateEmbedding(textChunk);
          embeddings.push(vector);
        }
      } catch (err) {
        console.error(
          "❌ Error while creating embeddings:",
          err.message || err
        );
        return res.status(500).json({
          error: "Embedding generation failed",
          details: err.message || err,
        });
      }
    }

    console.log(`✅ Total embeddings created: ${embeddings.length}`);

    // Prepare vectors for Pinecone
    const index = pineConeIndex();
    const vectors = embeddings.map((values, i) => ({
      id: `${docId}-${i}`,
      values,
      metadata: {
        docId,
        chunk: i,
        text: rawChunks[i],
      },
    }));

    console.log(`📤 Uploading ${vectors.length} vectors to Pinecone...`);
    await index.namespace("pdf-chat").upsert(vectors);

    res.json({ ok: true, docId, chunks: rawChunks.length });
  } catch (err) {
    console.error("🔥 Upload failed:", err.message || err);
    res.status(500).json({
      error: "Server error during upload",
      details: err.message || err,
    });
  }
});
