import { TaskItem } from "./TaskItem.jsx";

export function TaskList({ tasks, loading, error, onToggle, onEdit, onDelete, onCreate, onRetry }) {
  if (loading) {
    return (
      <div className="state-panel" aria-live="polite">
        <span className="loading-orbit" />
        <p>Gathering your tasks...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-panel state-error" role="alert">
        <span className="state-symbol">!</span>
        <h3>We could not load your workspace.</h3>
        <p>{error}</p>
        <button className="button button-quiet" type="button" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="state-panel">
        <span className="empty-orbit" aria-hidden="true">✳</span>
        <h3>Your next good idea starts here.</h3>
        <p>No tasks match this view. Add a task or change your filters.</p>
        <button className="button button-primary" type="button" onClick={onCreate}>
          Create your first task <span aria-hidden="true">↗</span>
        </button>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
