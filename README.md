# Taskflow — Full-Stack CRUD Application

A full-stack task manager built for **Codveda Internship — Level 3 (Advanced), Task 1**. The application demonstrates complete Create, Read, Update, and Delete (CRUD) operations using a React frontend, an Express REST API, and PostgreSQL persistence.

## Features

- Create tasks with a title, description, status, priority, and optional due date.
- View tasks in a responsive dashboard.
- Edit existing tasks and update their details.
- Mark tasks as completed or move them back to the to-do list.
- Delete tasks with a confirmation step.
- Search tasks by title or description.
- Filter tasks by status and priority.
- View task totals and progress summaries.
- Receive clear loading, success, empty, and error states.
- Use a PostgreSQL database with a versioned SQL migration.
- Run automated API tests without requiring a live database.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite |
| Styling | CSS3, responsive layouts and reduced-motion support |
| Backend | Node.js 24+, Express 5 |
| API | REST, JSON |
| Database | PostgreSQL 17 |
| Validation | Zod |
| Database access | node-postgres (pg), parameterized SQL |
| Security | Helmet, CORS allowlist, API rate limiting, JSON size limit |
| Testing | Node.js test runner, Supertest |
| Local database | Docker Compose |

The backend uses an explicit repository layer and parameterized SQL instead of an ORM. This keeps the CRUD queries visible and makes the database behavior easier to learn.

## Project structure

~~~text
Build-a-Full-Stack-CRUD-Application/
├── .env.example
├── .gitignore
├── .github/
│   └── workflows/
│       └── ci.yml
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
    │       ├── api/
    │       │   └── tasks.js
    │       ├── components/
    │       │   ├── TaskForm.jsx
    │       │   ├── TaskItem.jsx
    │       │   └── TaskList.jsx
    │       ├── hooks/
    │       │   └── useTasks.js
    │       ├── main.jsx
    │       └── styles.css
    └── server/
        ├── package.json
        ├── src/
        │   ├── app.js
        │   ├── config/
        │       └── env.js
        │   ├── db/
        │   │   ├── migrations/
        │   │   │   └── 001_create_tasks.sql
        │   │   ├── migrate.js
        │   │   └── pool.js
        │   ├── middleware/
        │   │   └── errorHandler.js
        │   ├── repositories/
        │   │   └── taskRepository.js
        │   ├── routes/
        │   │   └── tasks.js
        │   ├── validators/
        │   │   └── taskSchemas.js
        │   └── server.js
        └── test/
            └── tasks.test.js
~~~

## Requirements

- Node.js 24 LTS or a newer supported LTS release.
- npm (included with Node.js).
- Docker Desktop with Docker Compose, or a locally installed PostgreSQL server.
- Git (for cloning the repository).

Check the installed tools:

~~~cmd
node --version
npm --version
docker --version
docker compose version
~~~

## Run the application on Windows

The following steps use Windows Command Prompt. Run commands from the repository root.

### 1. Download the project

Open Command Prompt:

~~~cmd
mkdir D:\Projects
cd /d D:\Projects
git clone https://github.com/Zhir-Error/Build-a-Full-Stack-CRUD-Application.git
cd Build-a-Full-Stack-CRUD-Application
~~~

Alternatively, open the repository on GitHub, select **Code → Download ZIP**, extract the archive, and open the extracted project folder.

### 2. Configure environment variables

Copy the example file to .env in the repository root.

~~~cmd
copy .env.example .env
~~~

The example values are for local development only. Do not use the example password in a hosted environment.

### 3. Start PostgreSQL

Start Docker Desktop, then run:

~~~cmd
docker compose up -d db
~~~

Check the database container:

~~~cmd
docker compose ps
~~~

Wait until the PostgreSQL health check reports healthy.

To use a PostgreSQL server installed outside Docker, skip this step and update DATABASE_URL in the root .env file with your own database connection string.

### 4. Install dependencies

From the repository root:

~~~cmd
npm install
~~~

npm installs dependencies for both workspace packages: the React client and the Express server.

### 5. Create the database tables

~~~cmd
npm run db:migrate
~~~

The migration creates the tasks table and a schema migration history table. An already-applied migration is not executed again.

### 6. Start the frontend and backend

~~~cmd
npm run dev
~~~

Open the React application:

- Frontend: http://localhost:5173
- API health check: http://localhost:4000/api/health
- Tasks endpoint: http://localhost:4000/api/tasks

The root development command starts the API and Vite client together. Vite proxies API requests to Express. Keep the terminal open while using the application. Press **Ctrl + C** to stop both development processes.

## Run in Visual Studio Code

1. Open the project folder in VS Code:

   ~~~cmd
   code .
   ~~~

2. Select **Terminal → New Terminal**.
3. Complete the environment, PostgreSQL, dependency installation, and migration steps above.
4. Run npm run dev in the integrated terminal.
5. Open http://localhost:5173 in your browser.

No separate frontend or backend terminal is needed when using the root development command.

## PostgreSQL configuration

The local Docker Compose service uses these development values:

| Setting | Local value |
| --- | --- |
| Database | taskflow |
| Username | taskflow |
| Password | taskflow_dev_password |
| Host | localhost |
| Port | 5432 |

The connection string in .env.example is:

~~~env
DATABASE_URL=postgresql://taskflow:taskflow_dev_password@localhost:5432/taskflow
~~~

For a locally installed or hosted PostgreSQL server, replace the connection string with the correct host, port, database, username, and password. Keep real credentials out of Git.

## REST API

Base URL during local development: http://localhost:4000/api

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /health | API and database health |
| GET | /tasks | List tasks |
| GET | /tasks/summary | Task totals grouped by status |
| GET | /tasks/:id | Retrieve one task |
| POST | /tasks | Create a task |
| PATCH | /tasks/:id | Update selected task fields |
| DELETE | /tasks/:id | Delete a task |

### List query parameters

The list endpoint supports:

- q — searches task titles and descriptions.
- status — filters by todo, in_progress, or done.
- priority — filters by low, medium, or high.
- page — 1-based page number.
- pageSize — number of records per page, up to 100.

List responses include a data array and pagination metadata. Invalid request data returns HTTP 400. A task that does not exist returns HTTP 404. Successful deletion returns HTTP 204.

### Task fields

| Field | Type | Rules |
| --- | --- | --- |
| id | UUID | Generated by PostgreSQL |
| title | String | Required, 1–120 characters |
| description | String | Optional, up to 1,000 characters |
| status | String | todo, in_progress, or done |
| priority | String | low, medium, or high |
| dueDate | Date or null | Optional YYYY-MM-DD date |
| createdAt | Timestamp | Generated by PostgreSQL |
| updatedAt | Timestamp | Updated when a task changes |

Example request body for creating a task:

~~~json
{
  "title": "Prepare internship submission",
  "description": "Review the application and verify the README.",
  "status": "todo",
  "priority": "high",
  "dueDate": "2027-01-15"
}
~~~

The same fields can be updated with PATCH. Send only the fields that need to change.

## How the application works

1. React components render the dashboard, task list, filters, and create/edit dialog.
2. The useTasks hook manages task data, summary data, loading state, errors, and mutations.
3. The frontend API module sends HTTP requests to the Express REST API.
4. Express routes validate incoming data with Zod before calling the repository layer.
5. The PostgreSQL repository executes parameterized SQL statements.
6. PostgreSQL stores the task records and returns the updated data to the client.

The server also provides an in-memory repository for isolated API tests. The actual application uses PostgreSQL.

## Database model

The tasks table contains:

- UUID primary key.
- Required task title and optional description.
- Status and priority values protected by database check constraints.
- Optional due date.
- Creation and update timestamps.
- Indexes for status, priority, and creation-date sorting.

The initial schema is stored in:

packages/server/src/db/migrations/001_create_tasks.sql

The migration runner records each applied migration in schema_migrations.

## Security and engineering notes

- SQL values are parameterized; user-provided values are never concatenated into SQL statements.
- Request bodies, query parameters, date values, and UUID route parameters are validated.
- Helmet supplies common HTTP security headers.
- CORS only permits origins configured in CLIENT_ORIGIN.
- API requests are rate limited and JSON request bodies have a 20 KB size limit.
- Centralized error handling returns structured messages without exposing stack traces or database internals.
- PostgreSQL credentials are read from environment variables.
- The database connection pool is closed during graceful server shutdown.
- The API integration test uses an isolated in-memory repository and does not delete or modify local database records.

## Tests and production build

Run the API tests:

~~~cmd
npm test
~~~

Build the React frontend:

~~~cmd
npm run build
~~~

The API test verifies validation, task creation, listing, searching, reading, updating, summary counts, and deletion. It uses Supertest and the Node.js test runner, so it does not require a running PostgreSQL server.

The GitHub Actions workflow additionally starts PostgreSQL, applies the actual database migration, runs the API tests, and builds the client on pushes and pull requests targeting main.

## Manual verification checklist

- [ ] Start PostgreSQL and confirm that its health check is successful.
- [ ] Run the database migration.
- [ ] Start the React and Express development servers.
- [ ] Create a task with a title, description, priority, status, and due date.
- [ ] Refresh the page and confirm that the task remains saved.
- [ ] Edit a task and confirm the changes persist.
- [ ] Mark a task complete and move it back to to do.
- [ ] Search by task title and description.
- [ ] Filter by status and priority.
- [ ] Delete a task and confirm it disappears.
- [ ] Try invalid data and confirm the API returns a validation error.
- [ ] Check the interface at desktop, tablet, and mobile widths.
- [ ] Run npm test and npm run build.

## Troubleshooting

**The API cannot connect to PostgreSQL**

- Confirm Docker Desktop is running.
- Run docker compose ps and check that the database is healthy.
- Confirm DATABASE_URL in the root .env file matches the database credentials and port.
- Run npm run db:migrate after PostgreSQL is available.

**The frontend cannot reach the API**

- Confirm the backend is running on port 4000.
- Open http://localhost:4000/api/health.
- Confirm the Vite development server is running on port 5173.

**A port is already in use**

- Stop the process using port 4000 or 5173.
- If you change the API port, also update the Vite proxy in packages/client/vite.config.js.

## Deployment notes and limitations

This is an educational, single-user CRUD application. It does **not** include user accounts, authentication, authorization, or per-user data isolation. Do not expose it as a public multi-user service or store sensitive information until those controls have been implemented.

Before deployment, provision a managed PostgreSQL database, configure strong production secrets, set the exact front-end origin in CLIENT_ORIGIN, deploy the API and static client, run migrations as a release step, and enable HTTPS. Add authentication, authorization, and task ownership checks before supporting multiple users.

## Author

**ZHEER ARAZ**  
GitHub: https://github.com/Zhir-Error

---

**Task:** Codveda Internship — Level 3 (Advanced), Task  1 — Build a Full-Stack CRUD Application
