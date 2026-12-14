import { useCallback, useEffect, useState } from "react";
import { taskApi } from "../api/tasks.js";

const emptySummary = {
  total: 0,
  todo: 0,
  inProgress: 0,
  done: 0
};

export function useTasks(filters) {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState(emptySummary);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => {
    setRefreshKey((value) => value + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError("");

      try {
        const [taskResult, summaryResult] = await Promise.all([
          taskApi.list(filters, controller.signal),
          taskApi.summary(controller.signal)
        ]);

        setTasks(taskResult.data);
        setSummary(summaryResult.data);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "Unable to load tasks.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [filters.q, filters.status, filters.priority, refreshKey]);

  const createTask = useCallback(async (input) => {
    const result = await taskApi.create(input);
    refresh();
    return result.data;
  }, [refresh]);

  const updateTask = useCallback(async (id, input) => {
    const result = await taskApi.update(id, input);
    refresh();
    return result.data;
  }, [refresh]);

  const removeTask = useCallback(async (id) => {
    await taskApi.remove(id);
    refresh();
  }, [refresh]);

  return {
    tasks,
    summary,
    loading,
    error,
    refresh,
    createTask,
    updateTask,
    removeTask
  };
}
