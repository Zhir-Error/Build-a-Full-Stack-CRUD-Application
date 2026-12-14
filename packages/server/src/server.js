import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { pool } from "./db/pool.js";

const app = createApp();
const server = app.listen(env.PORT, () => {
  console.log("Taskflow API listening on http://localhost:" + env.PORT);
});

let isShuttingDown = false;

async function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(signal + " received. Shutting down API.");

  server.close(async (error) => {
    try {
      await pool.end();
      if (error) {
        console.error("HTTP server shutdown failed:", error.message);
        process.exitCode = 1;
      }
    } catch (databaseError) {
      console.error("Database pool shutdown failed:", databaseError.message);
      process.exitCode = 1;
    }
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
