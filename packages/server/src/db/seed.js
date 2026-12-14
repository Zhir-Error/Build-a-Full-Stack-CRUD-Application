import { pool } from "./pool.js";

const sampleTasks = [
  {
    title: "Map the project requirements",
    description: "Confirm the user stories, acceptance criteria, and API contract.",
    status: "done",
    priority: "high",
    dueDate: null
  },
  {
    title: "Build the task dashboard",
    description: "Create the responsive React workspace and task filters.",
    status: "in_progress",
    priority: "high",
    dueDate: "2027-01-18"
  },
  {
    title: "Review the release checklist",
    description: "Check configuration, database backups, and deployment notes.",
    status: "todo",
    priority: "medium",
    dueDate: "2027-01-24"
  }
];

async function seed() {
  try {
    const existing = await pool.query("SELECT COUNT(*)::int AS count FROM tasks");

    if (existing.rows[0].count > 0) {
      console.info("Seed skipped: the tasks table already contains records.");
      return;
    }

    for (const task of sampleTasks) {
      await pool.query(
        `INSERT INTO tasks (title, description, status, priority, due_date)
         VALUES ($1, $2, $3, $4, $5)`,
        [task.title, task.description, task.status, task.priority, task.dueDate]
      );
    }

    console.info(`Inserted ${sampleTasks.length} sample tasks.`);
  } finally {
    await pool.end();
  }
}

seed().catch((error) => {
  console.error("Database seeding failed:", error.message);
  process.exitCode = 1;
});
