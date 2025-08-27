import { Pinecone } from "@pinecone-database/pinecone";

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

export const pineConeIndex = () => pc.index(process.env.PINECONE_INDEX);

export async function ensureIndexExists(dimension) {
  const name = process.env.PINECONE_INDEX;
  const existingList = await pc.listIndexes();
  const existingIndex = existingList.indexes?.find((index) => index.name === name);
  
  if (existingIndex) {
    // Check if dimension matches
    if (existingIndex.dimension !== dimension) {
      console.log(`⚠️  Index dimension mismatch. Expected: ${dimension}, Got: ${existingIndex.dimension}`);
      console.log("🗑️  Deleting existing index to recreate with correct dimensions...");
      await pc.deleteIndex(name);
      console.log("✅ Index deleted, will create new one");
      // Wait a bit for deletion to complete
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
  
  // Create index if it doesn't exist or was deleted
  const currentList = await pc.listIndexes();
  if (!currentList.indexes?.some((index) => index.name === name)) {
    console.log(`🏗️  Creating new index '${name}' with ${dimension} dimensions...`);
    await pc.createIndex({
      name,
      dimension,
      spec: {
        serverless: {
          cloud: "aws",
          region: "us-east-1",
        },
      },
    });
    console.log("✅ Index created successfully");
  } else {
    console.log("✅ Index already exists with correct dimensions");
  }
}
