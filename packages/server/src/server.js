import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { pool } from "./db/pool.js";

const app = createApp();
let server;
let shuttingDown = false;

async function start() {
  // Fail fast instead of accepting requests while the database is unavailable.
  await pool.query("SELECT 1");

  server = app.listen(env.PORT, () => {
    console.info(`TaskFlow API listening on http://localhost:${env.PORT}`);
  });
}

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.info(`${signal} received. Shutting down TaskFlow API.`);

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
    await pool.end();
    process.exitCode = 0;
  } catch (error) {
    console.error("Shutdown failed:", error.message);
    process.exitCode = 1;
  }
}

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));

start().catch(async (error) => {
  console.error("Unable to start TaskFlow API:", error.message);
  try {
    await pool.end();
  } catch (shutdownError) {
    console.error("Database pool shutdown failed:", shutdownError.message);
  }
  process.exitCode = 1;
});
