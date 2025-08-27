import express from "express";
import "dotenv/config";
import { ingestRouter } from "./routes/injest.js";
import cors from "cors";
import { ensureIndexExists } from "./services/pinecone.js";
import { chatRouter } from "./routes/chat.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use("/api", ingestRouter);
app.use("/api", chatRouter);

const PORT = Number(process.env.PORT || 5050);

// Start server first
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);

  // Then initialize services in background
  (async () => {
    try {
      // Use 384 dimensions for the local @xenova/transformers model
      const dimension = 384;
      await ensureIndexExists(dimension);
      console.log("✅ Pinecone index ready");
    } catch (err) {
      console.error("❌ Error initializing services:", err);
    }
  })();
});
