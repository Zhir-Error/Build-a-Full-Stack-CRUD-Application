import { useEffect, useState } from "react";

const initialValues = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  dueDate: ""
};

export function TaskForm({ task, onClose, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !saving) onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, saving]);

  useEffect(() => {
    setValues(task ? {
      title: task.title,
      description: task.description || "",
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate || ""
    } : initialValues);
    setError("");
  }, [task]);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await onSubmit({
        ...values,
        title: values.title.trim(),
        description: values.description.trim(),
        dueDate: values.dueDate || null
      });
      onClose();
    } catch (submitError) {
      setError(submitError.message || "Unable to save this task.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !saving) onClose();
    }}>
      <section
        className="task-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-dialog-title"
      >
        <div className="dialog-topline">
          <span className="eyebrow">{task ? "REFINE YOUR PLAN" : "MAKE A LITTLE PROGRESS"}</span>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog" disabled={saving}>×</button>
        </div>

        <h2 id="task-dialog-title">{task ? "Edit task" : "Create a task"}</h2>
        <p className="dialog-copy">Give this task a clear name and the details you need to move it forward.</p>

        <form onSubmit={handleSubmit} className="task-form">
          <label className="field field-wide">
            <span>Task title <b>*</b></span>
            <input
              autoFocus
              name="title"
              value={values.title}
              onChange={updateField}
              maxLength={120}
              required
              placeholder="What needs your attention?"
            />
          </label>

          <label className="field field-wide">
            <span>Description</span>
            <textarea
              name="description"
              value={values.description}
              onChange={updateField}
              maxLength={1000}
              rows={3}
              placeholder="Add a little context..."
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span>Priority</span>
              <select name="priority" value={values.priority} onChange={updateField}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <label className="field">
              <span>Status</span>
              <select name="status" value={values.status} onChange={updateField}>
                <option value="todo">To do</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </label>
          </div>

          <label className="field field-wide">
            <span>Due date <small>OPTIONAL</small></span>
            <input type="date" name="dueDate" value={values.dueDate} onChange={updateField} />
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}

          <div className="dialog-actions">
            <button type="button" className="button button-quiet" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="button button-primary" disabled={saving || !values.title.trim()}>
              {saving ? "Saving..." : task ? "Save changes" : "Create task"}
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
