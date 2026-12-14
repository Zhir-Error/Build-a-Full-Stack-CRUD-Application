import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { env } from "./config/env.js";
import { pool } from "./db/pool.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { createPostgresTaskRepository } from "./repositories/taskRepository.js";
import { createTaskRouter } from "./routes/tasks.js";

export function createApp({
  repository = createPostgresTaskRepository(pool),
  database = pool,
  enableRateLimit = true
} = {}) {
  const app = express();
  const allowedOrigins = env.CLIENT_ORIGIN.split(",").map((origin) => origin.trim());

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      const error = new Error("This origin is not allowed to access the API.");
      error.statusCode = 403;
      error.code = "ORIGIN_NOT_ALLOWED";
      return callback(error);
    },
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type"]
  }));
  app.use(express.json({ limit: "20kb" }));

  if (enableRateLimit) {
    app.use("/api", rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 180,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: {
        error: {
          code: "RATE_LIMITED",
          message: "Too many requests. Please try again later."
        }
      }
    }));
  }

  app.get("/api/health", async (req, res) => {
    await database.query("SELECT 1");
    res.json({ data: { status: "ok", service: "taskflow-api" } });
  });

  app.use("/api/tasks", createTaskRouter(repository));
  app.use("/api", notFoundHandler);
  app.use(errorHandler);

  return app;
}
