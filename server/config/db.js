import mongoose from "mongoose";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

mongoose.set("strictQuery", true);
mongoose.set("bufferCommands", false);

let localMongo;

export const connectDB = async () => {
  let mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/vidara";

  if (process.env.USE_LOCAL_MONGODB === "true") {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    const dataDirectory = fileURLToPath(new URL("../../.data/mongodb/", import.meta.url));
    await mkdir(dataDirectory, { recursive: true });
    localMongo = await MongoMemoryServer.create({
      binary: { version: "7.0.24" },
      instance: { dbPath: dataDirectory, ip: "127.0.0.1", storageEngine: "wiredTiger" }
    });
    mongoUri = localMongo.getUri("vidara");
  }

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
  } catch (error) {
    await disconnectDB();
    throw error;
  }

  console.log(`MongoDB connected: ${mongoose.connection.host}`);
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
  if (localMongo) {
    await localMongo.stop({ doCleanup: false });
    localMongo = undefined;
  }
};
