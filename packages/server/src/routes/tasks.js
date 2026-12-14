import { Router } from "express";
import { z } from "zod";

const taskStatuses = ["todo", "in_progress", "done"];
const taskPriorities = ["low", "medium", "high"];

const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(taskStatuses).optional(),
  priority: z.enum(taskPriorities).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50)
});

const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1000).default(""),
  status: z.enum(taskStatuses).default("todo"),
  priority: z.enum(taskPriorities).default("medium"),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().default(null)
});

const updateTaskSchema = createTaskSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "At least one field must be provided."
);

const idSchema = z.string().uuid();

function validateId(value) {
  const result = idSchema.safeParse(value);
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
