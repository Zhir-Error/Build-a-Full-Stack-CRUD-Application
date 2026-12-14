function formatDueDate(value) {
  if (!value) return null;

  const date = new Date(value + "T00:00:00");
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric"
  }).format(date);
}

const statusLabels = {
  todo: "To do",
  in_progress: "In progress",
  done: "Completed"
};

export function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const completed = task.status === "done";
  const dueDate = formatDueDate(task.dueDate);

  return (
    <article className={"task-item" + (completed ? " task-item-done" : "")}>
      <button
        type="button"
        className={"task-check" + (completed ? " task-check-active" : "")}
        onClick={() => onToggle(task)}
        aria-label={completed ? "Mark " + task.title + " as to do" : "Mark " + task.title + " as completed"}
        title={completed ? "Mark as to do" : "Mark as completed"}
      >
        {completed ? "✓" : ""}
      </button>

      <div className="task-content">
        <div className="task-title-row">
          <h3>{task.title}</h3>
          <span className={"priority-dot priority-" + task.priority} title={task.priority + " priority"} />
        </div>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-meta">
          <span className={"status-label status-" + task.status}>{statusLabels[task.status]}</span>
          <span className="priority-label">{task.priority} priority</span>
          {dueDate && <span className="task-due">Due {dueDate}</span>}
        </div>
      </div>

      <div className="task-actions">
        <button type="button" className="icon-button" onClick={() => onEdit(task)} aria-label={"Edit " + task.title} title="Edit task">↗</button>
        <button type="button" className="icon-button icon-button-danger" onClick={() => onDelete(task)} aria-label={"Delete " + task.title} title="Delete task">×</button>
      </div>
    </article>
  );
}
