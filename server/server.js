import dotenv from "dotenv";
import app from "./app.js";
import { connectDB, disconnectDB } from "./config/db.js";

dotenv.config();

const port = process.env.PORT || 5000;

try {
  await connectDB();
} catch (error) {
  console.error(`MongoDB startup failed (${error.code || error.name}). Check the database connection or enable local MongoDB for development.`);
  process.exit(1);
}

const server = app.listen(port, () => {
  console.log(`Vidara API running on port ${port}`);
});

const shutdown = () => {
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
