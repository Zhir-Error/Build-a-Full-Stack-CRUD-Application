import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { pool } from "./pool.js";

const migration = {
  id: "001_create_tasks",
  path: new URL("./migrations/001_create_tasks.sql", import.meta.url)
};

async function migrate() {
  const client = await pool.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id VARCHAR(120) PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    const existing = await client.query(
      "SELECT id FROM schema_migrations WHERE id = $1",
      [migration.id]
    );

    if (existing.rowCount > 0) {
      console.log("Database is up to date.");
      return;
    }

    const sql = await readFile(fileURLToPath(migration.path), "utf8");
    await client.query("BEGIN");

    try {
      await client.query(sql);
      await client.query(
        "INSERT INTO schema_migrations (id) VALUES ($1)",
        [migration.id]
      );
      await client.query("COMMIT");
      console.log("Applied migration:", migration.id);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch((error) => {
  console.error("Database migration failed:", error.message);
  process.exitCode = 1;
});
