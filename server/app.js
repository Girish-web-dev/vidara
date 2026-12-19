import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoSanitize from "express-mongo-sanitize";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import mongoose from "mongoose";
import morgan from "morgan";

import authRoutes from "./routes/authRoutes.js";
import historyRoutes from "./routes/historyRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import savedRoutes from "./routes/savedRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import videoRoutes from "./routes/videoRoutes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { getYoutubeApiKeyCount } from "./services/youtubeService.js";

dotenv.config();

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  })
);
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(mongoSanitize());

if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

app.get("/api/health", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    data: {
      service: "vidara-api",
      status: databaseConnected ? "ok" : "degraded",
      database: databaseConnected ? "connected" : "disconnected",
      youtubeMode:
        process.env.USE_MOCK_YOUTUBE === "true" || getYoutubeApiKeyCount() === 0
          ? "mock"
          : "live",
      youtubeKeyCount: getYoutubeApiKeyCount()
    }
  });
});

const requireDatabase = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ success: false, message: "The database is temporarily unavailable. Please try again shortly." });
  }
  return next();
};

app.use("/api/auth", requireDatabase, authRoutes);
app.use("/api/videos/:videoId/like", requireDatabase);
app.use("/api/videos", videoRoutes);
app.use("/api/recommendations", requireDatabase, recommendationRoutes);
app.use("/api/history", requireDatabase, historyRoutes);
app.use("/api/saved", requireDatabase, savedRoutes);
app.use("/api/users", requireDatabase, userRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
