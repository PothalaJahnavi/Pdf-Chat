import { Router } from "express";
import { z } from "zod";
import { pineConeIndex } from "../services/pinecone.js";


const bodySchema = z.object({
  question: z.string().min(1),
  topK: z.number().int().min(1).max(20).optional().default(5),
});

export const chatRouter = Router();

// Test endpoint
chatRouter.get("/chat", (req, res) => {
  res.json({ message: "Chat endpoint is working!" });
});

chatRouter.post("/chat", async (req, res) => {
  try {
    const { question, topK } = bodySchema.parse(req.body);

    // 1) Embed the query
    const { generateEmbedding } = await import("../services/embeder.js");
    const query = await generateEmbedding(question);

    // 2) Search Pinecone
    const index = pineConeIndex();
    const results = await index.namespace("pdf-chat").query({
      topK: topK ?? 1,
      vector: query,
      includeMetadata: true,
    });

    const contexts = (results.matches ?? [])
      .map((m) => m?.metadata?.text)
      .filter(Boolean)
      .slice(0, topK ?? 10);

    if (contexts.length === 0) {
      return res.json({
        text: "I couldn’t find relevant information. Please upload a PDF first.",
        sources: [],
      });
    }

    res.json({ text: contexts, sources: contexts });
  } catch (err) {
    console.error("❌ Chat error:", err);
    res.status(500).json({ error: err.message || "chat_failed" });
  }
});
