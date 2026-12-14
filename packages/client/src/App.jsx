import { useDeferredValue, useMemo, useState } from "react";
import { TaskForm } from "./components/TaskForm.jsx";
import { TaskList } from "./components/TaskList.jsx";
import { useTasks } from "./hooks/useTasks.js";

const statusOptions = [
  { value: "all", label: "All tasks" },
  { value: "todo", label: "To do" },
  { value: "in_progress", label: "In progress" },
  { value: "done", label: "Completed" }
];

function getTodayLabel() {
  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric"
  }).format(new Date());
}

export default function App() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const deferredSearch = useDeferredValue(search);

  const filters = useMemo(() => ({
    q: deferredSearch.trim(),
    status,
    priority
  }), [deferredSearch, status, priority]);

  const {
    tasks,
    summary,
    loading,
    error,
    refresh,
    createTask,
    updateTask,
    removeTask
  } = useTasks(filters);

  function openCreateDialog() {
    setEditingTask(null);
    setDialogOpen(true);
    setActionError("");
  }

  function openEditDialog(task) {
    setEditingTask(task);
    setDialogOpen(true);
    setActionError("");
  }

  async function handleSave(values) {
    if (editingTask) {
      await updateTask(editingTask.id, values);
      setNotice("Your changes have been saved.");
    } else {
      await createTask(values);
      setNotice("A new task is on your list.");
    }
    setActionError("");
  }

  async function handleToggle(task) {
    const nextStatus = task.status === "done" ? "todo" : "done";

    try {
      await updateTask(task.id, { status: nextStatus });
      setNotice(nextStatus === "done" ? "Nice work. Task completed." : "Task moved back to to do.");
      setActionError("");
    } catch (error) {
      setActionError(error.message);
    }
  }

  async function handleDelete(task) {
    const confirmed = window.confirm('Delete "' + task.title + '"? This cannot be undone.');
    if (!confirmed) return;

    try {
      await removeTask(task.id);
      setNotice("Task deleted.");
      setActionError("");
    } catch (error) {
      setActionError(error.message);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Taskflow home">
          <span className="brand-mark">t<span>·</span></span>
          <span>taskflow</span>
        </a>

        <nav className="top-nav" aria-label="Main navigation">
          <a className="nav-link nav-link-active" href="#workspace">Workspace</a>
          <a className="nav-link" href="#how-it-works">How it works</a>
        </nav>

        <div className="topbar-right">
          <span className="system-status"><i /> All systems ready</span>
          <button className="button button-small button-primary" type="button" onClick={openCreateDialog}>
            <span className="plus-mark">+</span> New task
          </button>
        </div>
      </header>

      <main className="page-wrap" id="workspace">
        <section className="hero-panel">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow"><span className="eyebrow-line" /> YOUR SPACE TO FOCUS <span className="hero-index">01 / 03</span></div>
            <h1>Make room for<br /><em>meaningful</em> work.</h1>
            <p>A thoughtful place for the things you want to move forward. One task, one clear next step.</p>
            <button className="hero-cta" type="button" onClick={openCreateDialog}>
              Create a task <span aria-hidden="true">↗</span>
            </button>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            <div className="hero-orbit orbit-three" />
            <div className="hero-core"><span>t</span><i /></div>
            <span className="orbit-node node-one" />
            <span className="orbit-node node-two" />
            <span className="orbit-node node-three" />
            <span className="art-caption">A LITTLE MORE<br />INTENTION, DAILY.</span>
          </div>
          <div className="hero-bottom">
            <span>BUILT FOR YOUR EVERYDAY MOMENTUM</span>
            <span>{getTodayLabel().toUpperCase()}</span>
          </div>
        </section>

        <section className="overview-section" aria-label="Task overview">
          <div className="section-intro">
            <div>
              <span className="eyebrow muted-eyebrow">THE BIG PICTURE</span>
              <h2>Your progress, in view.</h2>
            </div>
            <p>Small steps add up. Here's where things stand.</p>
          </div>

          <div className="stats-grid">
            <article className="stat-card stat-total">
              <div className="stat-card-top"><span>ALL TASKS</span><span className="stat-symbol">↗</span></div>
              <strong>{summary.total}</strong>
              <p>On your radar</p>
              <div className="stat-rail"><span style={{ width: summary.total ? "100%" : "0%" }} /></div>
            </article>
            <article className="stat-card">
              <div className="stat-card-top"><span>TO DO</span><span className="stat-symbol stat-symbol-soft">○</span></div>
              <strong>{summary.todo}</strong>
              <p>Ready when you are</p>
              <div className="stat-rail rail-sand"><span style={{ width: summary.total ? (summary.todo / summary.total * 100) + "%" : "0%" }} /></div>
            </article>
            <article className="stat-card">
              <div className="stat-card-top"><span>IN PROGRESS</span><span className="stat-symbol stat-symbol-blue">◌</span></div>
              <strong>{summary.inProgress}</strong>
              <p>Currently underway</p>
              <div className="stat-rail rail-blue"><span style={{ width: summary.total ? (summary.inProgress / summary.total * 100) + "%" : "0%" }} /></div>
            </article>
            <article className="stat-card">
              <div className="stat-card-top"><span>COMPLETED</span><span className="stat-symbol stat-symbol-green">✓</span></div>
              <strong>{summary.done}</strong>
              <p>Worth a little pause</p>
              <div className="stat-rail rail-green"><span style={{ width: summary.total ? (summary.done / summary.total * 100) + "%" : "0%" }} /></div>
            </article>
          </div>
        </section>

        <section className="workspace-section" aria-labelledby="tasks-heading">
          <div className="workspace-heading">
            <div>
              <span className="eyebrow muted-eyebrow">YOUR WORKSPACE <span className="heading-count">{String(tasks.length).padStart(2, "0")}</span></span>
              <h2 id="tasks-heading">The task board<span>.</span></h2>
            </div>
            <button className="button button-outline" type="button" onClick={openCreateDialog}>
              <span className="plus-mark">+</span> Add a task
            </button>
          </div>

          <div className="filter-bar">
            <div className="status-tabs" role="group" aria-label="Filter by task status">
              {statusOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={"status-tab" + (status === option.value ? " status-tab-active" : "")}
                  onClick={() => setStatus(option.value)}
                  aria-pressed={status === option.value}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="filter-controls">
              <label className="search-control">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  placeholder="Find a task..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  aria-label="Search tasks"
                />
              </label>
              <label className="select-control">
                <span className="sr-only">Filter by priority</span>
                <select value={priority} onChange={(event) => setPriority(event.target.value)}>
                  <option value="all">Any priority</option>
                  <option value="high">High priority</option>
                  <option value="medium">Medium priority</option>
                  <option value="low">Low priority</option>
                </select>
              </label>
            </div>
          </div>

          {actionError && <div className="inline-alert" role="alert">{actionError}</div>}
          {notice && <div className="notice-line" role="status">{notice}</div>}

          <TaskList
            tasks={tasks}
            loading={loading}
            error={error}
            onToggle={handleToggle}
            onEdit={openEditDialog}
            onDelete={handleDelete}
            onCreate={openCreateDialog}
            onRetry={refresh}
          />
        </section>

        <section className="closing-note" id="how-it-works">
          <div className="closing-mark">✳</div>
          <div>
            <span className="eyebrow muted-eyebrow">A NOTE TO YOURSELF</span>
            <p>Progress isn't about doing everything.<br /><em>It's about doing the next right thing.</em></p>
          </div>
          <span className="closing-side">KEEP<br />GOING ↗</span>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="/" aria-label="Taskflow home">
          <span className="brand-mark">t<span>·</span></span><span>taskflow</span>
        </a>
        <span>MADE FOR CLEARER DAYS.</span>
        <span>REACT · EXPRESS · POSTGRESQL</span>
      </footer>

      {dialogOpen && (
        <TaskForm
          task={editingTask}
          onClose={() => setDialogOpen(false)}
          onSubmit={handleSave}
        />
      )}
    </div>
  );
}
