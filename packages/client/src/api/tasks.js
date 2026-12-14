const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

async function request(path, options = {}) {
  const response = await fetch(API_BASE + path, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    },
    signal: options.signal
  });

  if (response.status === 204) {
    return null;
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = payload.error?.message || "The request could not be completed.";
    throw new Error(message);
  }

  return payload;
}

function toQueryString(filters) {
  const params = new URLSearchParams();

  if (filters.q) params.set("q", filters.q);
  if (filters.status && filters.status !== "all") params.set("status", filters.status);
  if (filters.priority && filters.priority !== "all") params.set("priority", filters.priority);
  params.set("page", "1");
  params.set("pageSize", "100");

  return "?" + params.toString();
}

export const taskApi = {
  async list(filters, signal) {
    return request("/tasks" + toQueryString(filters), { signal });
  },

  async summary(signal) {
    return request("/tasks/summary", { signal });
  },

  async create(input) {
    return request("/tasks", {
      method: "POST",
      body: JSON.stringify(input)
    });
  },

  async update(id, input) {
    return request("/tasks/" + encodeURIComponent(id), {
      method: "PATCH",
      body: JSON.stringify(input)
    });
  },

  async remove(id) {
    return request("/tasks/" + encodeURIComponent(id), {
      method: "DELETE"
    });
  }
};
