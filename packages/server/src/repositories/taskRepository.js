import { randomUUID } from "node:crypto";

const taskColumns = `
  id,
  title,
  description,
  status,
  priority,
  due_date AS "dueDate",
  created_at AS "createdAt",
  updated_at AS "updatedAt"
`;

const columnByField = {
  title: "title",
  description: "description",
  status: "status",
  priority: "priority",
  dueDate: "due_date"
};

export function createPostgresTaskRepository(pool) {
  return {
    async list(filters) {
      const conditions = [];
      const values = [];

      if (filters.q) {
        values.push("%" + filters.q + "%");
        conditions.push("(title ILIKE $" + values.length + " OR description ILIKE $" + values.length + ")");
      }

      if (filters.status) {
        values.push(filters.status);
        conditions.push("status = $" + values.length);
      }

      if (filters.priority) {
        values.push(filters.priority);
        conditions.push("priority = $" + values.length);
      }

      const where = conditions.length ? "WHERE " + conditions.join(" AND ") : "";
      const countResult = await pool.query(
        "SELECT COUNT(*)::int AS total FROM tasks " + where,
        values
      );

      const pageValues = [...values, filters.pageSize, (filters.page - 1) * filters.pageSize];
      const rows = await pool.query(
        "SELECT " + taskColumns + " FROM tasks " + where +
        " ORDER BY created_at DESC LIMIT $" + (pageValues.length - 1) +
        " OFFSET $" + pageValues.length,
        pageValues
      );

      return { data: rows.rows, total: countResult.rows[0].total };
    },

    async summary() {
      const result = await pool.query(`
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status = 'todo')::int AS todo,
          COUNT(*) FILTER (WHERE status = 'in_progress')::int AS "inProgress",
          COUNT(*) FILTER (WHERE status = 'done')::int AS done
        FROM tasks
      `);
      return result.rows[0];
    },

    async findById(id) {
      const result = await pool.query(
        "SELECT " + taskColumns + " FROM tasks WHERE id = $1",
        [id]
      );
      return result.rows[0] ?? null;
    },

    async create(input) {
      const result = await pool.query(
        `INSERT INTO tasks (title, description, status, priority, due_date)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING ${taskColumns}`,
        [input.title, input.description, input.status, input.priority, input.dueDate]
      );
      return result.rows[0];
    },

    async update(id, input) {
      const entries = Object.entries(input);
      const values = [];
      const assignments = entries.map(([field, value]) => {
        values.push(value);
        return columnByField[field] + " = $" + values.length;
      });

      values.push(id);

      const result = await pool.query(
        "UPDATE tasks SET " + assignments.join(", ") +
        ", updated_at = NOW() WHERE id = $" + values.length +
        " RETURNING " + taskColumns,
        values
      );

      return result.rows[0] ?? null;
    },

    async remove(id) {
      const result = await pool.query(
        "DELETE FROM tasks WHERE id = $1 RETURNING id",
        [id]
      );
      return result.rowCount > 0;
    }
  };
}

export function createInMemoryTaskRepository() {
  const tasks = new Map();

  return {
    async list(filters) {
      let rows = [...tasks.values()];

      if (filters.q) {
        const query = filters.q.toLowerCase();
        rows = rows.filter((task) =>
          (task.title + " " + task.description).toLowerCase().includes(query)
        );
      }

      if (filters.status) {
        rows = rows.filter((task) => task.status === filters.status);
      }

      if (filters.priority) {
        rows = rows.filter((task) => task.priority === filters.priority);
      }

      rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      const total = rows.length;
      const offset = (filters.page - 1) * filters.pageSize;

      return {
        data: rows.slice(offset, offset + filters.pageSize),
        total
      };
    },

    async summary() {
      const values = [...tasks.values()];
      return {
        total: values.length,
        todo: values.filter((task) => task.status === "todo").length,
        inProgress: values.filter((task) => task.status === "in_progress").length,
        done: values.filter((task) => task.status === "done").length
      };
    },

    async findById(id) {
      return tasks.get(id) ?? null;
    },

    async create(input) {
      const now = new Date().toISOString();
      const task = {
        id: randomUUID(),
        ...input,
        createdAt: now,
        updatedAt: now
      };
      tasks.set(task.id, task);
      return task;
    },

    async update(id, input) {
      const existing = tasks.get(id);
      if (!existing) return null;

      const updated = {
        ...existing,
        ...input,
        updatedAt: new Date().toISOString()
      };
      tasks.set(id, updated);
      return updated;
    },

    async remove(id) {
      return tasks.delete(id);
    }
  };
}
