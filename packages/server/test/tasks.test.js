import assert from "node:assert/strict";
import { test } from "node:test";
import request from "supertest";

process.env.DATABASE_URL ??= "postgresql://taskflow:taskflow_dev_password@localhost:5432/taskflow";

const [{ createApp }, { createInMemoryTaskRepository }] = await Promise.all([
  import("../src/app.js"),
  import("../src/repositories/taskRepository.js")
]);

const app = createApp({
  repository: createInMemoryTaskRepository(),
  enableRateLimit: false
});

test("task API validates input and completes the CRUD lifecycle", async () => {
  const invalid = await request(app)
    .post("/api/tasks")
    .send({ title: "   " });

  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.error.code, "VALIDATION_ERROR");

  const created = await request(app)
    .post("/api/tasks")
    .send({
      title: "Prepare internship submission",
      description: "Review the full-stack application.",
      priority: "high",
      status: "todo",
      dueDate: "2027-01-15"
    });

  assert.equal(created.status, 201);
  assert.equal(created.body.data.title, "Prepare internship submission");
  assert.ok(created.body.data.id);

  const taskId = created.body.data.id;

  const listed = await request(app)
    .get("/api/tasks")
    .query({ q: "internship", priority: "high" });

  assert.equal(listed.status, 200);
  assert.equal(listed.body.data.length, 1);
  assert.equal(listed.body.meta.total, 1);

  const read = await request(app).get("/api/tasks/" + taskId);
  assert.equal(read.status, 200);
  assert.equal(read.body.data.id, taskId);

  const updated = await request(app)
    .patch("/api/tasks/" + taskId)
    .send({ status: "done", title: "Submit internship task" });

  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.status, "done");
  assert.equal(updated.body.data.title, "Submit internship task");

  const summary = await request(app).get("/api/tasks/summary");
  assert.equal(summary.status, 200);
  assert.equal(summary.body.data.total, 1);
  assert.equal(summary.body.data.done, 1);

  const removed = await request(app).delete("/api/tasks/" + taskId);
  assert.equal(removed.status, 204);

  const missing = await request(app).get("/api/tasks/" + taskId);
  assert.equal(missing.status, 404);
  assert.equal(missing.body.error.code, "TASK_NOT_FOUND");
});
