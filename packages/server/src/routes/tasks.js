import { Router } from "express";
import {
  createTaskSchema,
  listQuerySchema,
  taskIdSchema,
  updateTaskSchema
} from "../validators/taskSchemas.js";

function validateId(value) {
  const result = taskIdSchema.safeParse(value);
  if (!result.success) {
    const error = new Error("A valid task ID is required.");
    error.statusCode = 400;
    error.code = "INVALID_TASK_ID";
    throw error;
  }
  return result.data;
}

export function createTaskRouter(repository) {
  const router = Router();

  router.get("/summary", async (req, res) => {
    const summary = await repository.summary();
    res.json({ data: summary });
  });

  router.get("/", async (req, res) => {
    const filters = listQuerySchema.parse(req.query);
    const result = await repository.list(filters);

    res.json({
      data: result.data,
      meta: {
        page: filters.page,
        pageSize: filters.pageSize,
        total: result.total,
        totalPages: Math.ceil(result.total / filters.pageSize)
      }
    });
  });

  router.post("/", async (req, res) => {
    const input = createTaskSchema.parse(req.body);
    const task = await repository.create(input);
    res.status(201).json({ data: task });
  });

  router.get("/:id", async (req, res) => {
    const id = validateId(req.params.id);
    const task = await repository.findById(id);

    if (!task) {
      return res.status(404).json({
        error: { code: "TASK_NOT_FOUND", message: "Task not found." }
      });
    }

    res.json({ data: task });
  });

  router.patch("/:id", async (req, res) => {
    const id = validateId(req.params.id);
    const input = updateTaskSchema.parse(req.body);
    const task = await repository.update(id, input);

    if (!task) {
      return res.status(404).json({
        error: { code: "TASK_NOT_FOUND", message: "Task not found." }
      });
    }

    res.json({ data: task });
  });

  router.delete("/:id", async (req, res) => {
    const id = validateId(req.params.id);
    const removed = await repository.remove(id);

    if (!removed) {
      return res.status(404).json({
        error: { code: "TASK_NOT_FOUND", message: "Task not found." }
      });
    }

    res.status(204).end();
  });

  return router;
}
