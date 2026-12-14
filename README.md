# TaskFlow — Full-Stack CRUD Application

A responsive full-stack task manager built for **Codveda Internship — Level 3 (Advanced), Task 1**. It demonstrates Create, Read, Update, and Delete (CRUD) operations with a React frontend, an Express REST API, and PostgreSQL persistence.

## Features

- Create tasks with a title, description, status, priority, and optional due date.
- View tasks in a responsive dashboard with task totals and progress summaries.
- Edit task details and change task status.
- Delete tasks with a confirmation step.
- Search by title and description.
- Filter by status and priority.
- Paginate API results to keep list responses bounded.
- Display loading, empty, validation, connection-error, and success states.
- Persist records in PostgreSQL with a versioned SQL migration.
- Seed a few sample records for local demonstration.
- Run automated API tests using an in-memory repository.
- Run GitHub Actions checks for migrations, API tests, and the frontend build.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8 |
| Styling | CSS3, responsive layouts, reduced-motion support |
| Backend | Node.js 24+, Express 5 |
| API | REST, JSON |
| Database | PostgreSQL 17 |
| Data access | node-postgres (pg), parameterized SQL |
| Validation | Zod |
| Security middleware | Helmet, CORS allowlist, API rate limiting |
| Testing | Node.js test runner, Supertest |
| CI | GitHub Actions |

## Project structure

```text
Build-a-Full-Stack-CRUD-Application/
├── .github/workflows/ci.yml
├── .env.example
├── .gitignore
├── .nvmrc
├── docker-compose.yml
├── package.json
├── README.md
└── packages/
    ├── client/
    │   ├── index.html
    │   ├── package.json
    │   ├── vite.config.js
    │   └── src/
    │       ├── App.jsx
    │       ├── api/tasks.js
    │       ├── components/
    │       │   ├── TaskForm.jsx
    │       │   ├── TaskItem.jsx
    │       │   └── TaskList.jsx
    │       ├── hooks/useTasks.js
    │       ├── main.jsx
    │       └── styles.css
    └── server/
        ├── package.json
        ├── src/
        │   ├── app.js
        │   ├── config/env.js
        │   ├── db/
        │   │   ├── migrations/001_create_tasks.sql
        │   │   ├── migrate.js
        │   │   ├── pool.js
        │   │   └── seed.js
        │   ├── middleware/errorHandler.js
        │   ├── repositories/taskRepository.js
        │   ├── routes/tasks.js
        │   ├── server.js
        │   └── validators/taskSchemas.js
        └── test/tasks.test.js
```

## Requirements

- Node.js **24 or newer**.
- npm 10 or newer.
- Docker Desktop with Docker Compose, or a PostgreSQL 17 database.
- Git (optional, for cloning the repository).

Check the installed tools:

```bash
node --version
npm --version
docker --version
docker compose version
```

The repository includes an `.nvmrc` file set to Node.js 24. The project uses npm workspaces to manage the frontend and backend from one root directory.

## Run the application on Windows

Run all commands from the repository root unless a step says otherwise.

### 1. Download the project

Clone the repository:

```bash
git clone https://github.com/Zhir-Error/Build-a-Full-Stack-CRUD-Application.git
cd Build-a-Full-Stack-CRUD-Application
```

Alternatively, open the repository on GitHub, select **Code → Download ZIP**, extract the archive, and open the extracted folder in Visual Studio Code.

### 2. Configure environment variables

Copy the example file to `.env` in the repository root.

Windows Command Prompt:

```cmd
copy .env.example .env
```

PowerShell:

```powershell
Copy-Item .env.example .env
```

The example database credentials are for local development only. Do not use them on a public or production server.

### 3. Start PostgreSQL

The included Docker Compose file starts PostgreSQL 17:

```bash
docker compose up -d db
```

Check the container status:

```bash
docker compose ps
```

Wait until the database health check reports that it is healthy.

To use an existing PostgreSQL 17 server instead, update `DATABASE_URL` in the root `.env` file and skip the Docker step.

### 4. Install dependencies

From the repository root, run:

```bash
npm install
```

npm installs dependencies for both workspace packages.

### 5. Create the database tables

Run the database migration:

```bash
npm run db:migrate
```

The migration creates the `tasks` table, its constraints, indexes, and a migration-history record. It can be run again safely.

### 6. Add sample tasks (optional)

To insert demonstration records into an empty task table:

```bash
npm run db:seed
```

The seed script skips insertion when the table already contains tasks, so re-running it will not add another copy of the sample set.

### 7. Start the frontend and backend

```bash
npm run dev
```

Open the application:

- **Frontend:** http://localhost:5173
- **API health check:** http://localhost:4000/api/health
- **Task collection:** http://localhost:4000/api/tasks

The Vite development server proxies `/api` requests to Express. Keep the terminal open while using the application. Press **Ctrl + C** to stop the development processes.

### 8. Build and test

Create the frontend production build:

```bash
npm run build
```

Run the automated API tests:

```bash
npm test
```

The API tests use an in-memory repository and do not require a running database. The application itself requires PostgreSQL. GitHub Actions also starts PostgreSQL, applies the migration, runs the API tests, and builds the frontend.

## REST API

Base URL during local development: `http://localhost:4000/api`.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/health` | Check API and database availability |
| GET | `/tasks/summary` | Get task totals by status |
| GET | `/tasks` | List tasks, with optional filters and pagination |
| GET | `/tasks/:id` | Retrieve one task by UUID |
| POST | `/tasks` | Create a task |
| PATCH | `/tasks/:id` | Update one or more task fields |
| DELETE | `/tasks/:id` | Delete a task |

### List filters and pagination

The list endpoint supports these query parameters:

| Parameter | Accepted values | Default |
| --- | --- | --- |
| `q` | Search text, up to 100 characters | Empty |
| `status` | `todo`, `in_progress`, `done` | All |
| `priority` | `low`, `medium`, `high` | All |
| `page` | Positive integer | `1` |
| `pageSize` | Integer from 1 to 100 | `50` |

Example:

```text
GET /api/tasks?q=internship&status=todo&priority=high&page=1&pageSize=20
```

List responses include a `data` array and `meta` pagination information.

### Task fields

| Field | Type | Rules |
| --- | --- | --- |
| `id` | UUID | Generated by PostgreSQL |
| `title` | String | Required, 1–120 characters |
| `description` | String | Optional, up to 1,000 characters |
| `status` | String | `todo`, `in_progress`, or `done` |
| `priority` | String | `low`, `medium`, or `high` |
| `dueDate` | Date or null | Optional ISO date (`YYYY-MM-DD`) |
| `createdAt` | Timestamp | Generated by PostgreSQL |
| `updatedAt` | Timestamp | Maintained by PostgreSQL |

Example request to create a task:

```json
{
  "title": "Prepare internship submission",
  "description": "Review the application and verify the README.",
  "status": "todo",
  "priority": "high",
  "dueDate": "2027-01-15"
}
```

The API validates request bodies, path parameters, and query parameters. Invalid input returns a structured 400 response. A task or route that does not exist returns 404.

## Configuration

The environment file is located in the repository root.

| Variable | Purpose | Local example |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment | `development` |
| `PORT` | Express server port | `4000` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://taskflow:taskflow_dev_password@localhost:5432/taskflow` |
| `CLIENT_ORIGIN` | Allowed browser origin | `http://localhost:5173` |

Never commit a real `.env` file, production password, API key, or database credential. The included `.gitignore` excludes local environment files.

## How the application works

1. React components render the task dashboard, filters, task list, and create/edit dialog.
2. The `useTasks` React hook loads task data and coordinates API actions and refresh state.
3. The frontend API module sends HTTP requests to the Express REST API.
4. Express routes validate input with Zod schemas before calling the repository layer.
5. The repository executes parameterized SQL against PostgreSQL.
6. PostgreSQL stores the records and returns the updated task data to the API.

The code separates presentation, API communication, validation, routing, database access, and error handling so each layer has a clear responsibility.

## Security and engineering notes

- SQL values are passed as parameters; request values are not concatenated into SQL statements.
- Request bodies, path IDs, and query parameters are validated.
- Helmet supplies common HTTP security headers.
- CORS only permits the configured frontend origin (requests without an Origin header are also accepted for local tools and health checks).
- API requests are rate limited and JSON request bodies have a size limit.
- Error responses do not expose internal stack traces to clients.
- Database credentials are kept in environment variables and excluded from version control.
- The example is a single-workspace demonstration. It does not implement authentication or per-user ownership. Before public multi-user deployment, add authentication, authorization, ownership checks, production secrets, HTTPS, backups, monitoring, and deployment-specific controls.

## Verification checklist

- [ ] Confirm Node.js 24 or newer and npm are installed.
- [ ] Start PostgreSQL and confirm that it is healthy.
- [ ] Copy `.env.example` to `.env`.
- [ ] Run `npm install`.
- [ ] Run `npm run db:migrate`.
- [ ] Optionally run `npm run db:seed`.
- [ ] Start the project with `npm run dev`.
- [ ] Create a task and verify it remains after refreshing the page.
- [ ] Edit a task and verify that the changes persist.
- [ ] Search by task title and description.
- [ ] Filter tasks by status and priority.
- [ ] Change a task between to-do and completed.
- [ ] Delete a task and confirm it disappears.
- [ ] Try invalid data and confirm that the API returns a validation response.
- [ ] Check the layout at desktop, tablet, and mobile widths.
- [ ] Run `npm test` and `npm run build`.

## Troubleshooting

**The API cannot connect to PostgreSQL**

- Confirm Docker is running and `docker compose ps` reports the database as healthy.
- Check that `DATABASE_URL` in the root `.env` matches the Docker Compose database name, username, password, and port.
- Run `npm run db:migrate` after the database is available.

**The frontend cannot reach the API**

- Confirm both development processes are running.
- Open http://localhost:4000/api/health and confirm the API responds.
- Confirm the Vite development server is running on port 5173.

**A port is already in use**

- Stop the process using port 4000 or 5173, or adjust the port and corresponding Vite proxy configuration.

**You want to stop PostgreSQL**

```bash
docker compose down
```

This keeps the named database volume so your tasks remain for the next run. To remove the local database volume as well, use `docker compose down -v`; this permanently deletes its local database data.

## Author

**ZHEER ARAZ**  
GitHub: https://github.com/Zhir-Error

---

**Task:** Codveda Internship — Level 3 (Advanced), Task  1 — Build a Full-Stack CRUD Application
