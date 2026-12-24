# Backend design principles

Follow this guide when adding, changing, or refactoring backend code. Write for a developer who wants to open a route, follow a request one function at a time, and understand exactly where data changes.

## 1. Start with the request

Before editing, read the closest existing endpoint, its tests, and the relevant schema. Identify the caller, accepted input, required permissions, expected response, and what must remain true if two requests arrive together.

Keep the request path visible in the code.

```text
Route → Middleware and validation → Controller → Service → Database functions
```

- Keep the public API, business rules, and stored data compatible unless the task requires a change.
- Follow the flow above for new features. When extending existing code, reuse the project's equivalent layers and helpers. Keep unrelated refactors out of the change.
- Prefer direct, named function calls. A reader should be able to find a handler by searching for its name.

## 2. Organize files by responsibility

Use this layout for a new Node.js, Express, and PostgreSQL backend. In other stacks, keep the same responsibilities and use the language's normal file conventions.

```text
backend/
├── server.js
├── package.json
├── .env.example
├── db/
│   └── schema.sql
├── src/
│   ├── app.js
│   ├── config/
│   │   └── index.js
│   ├── routes/
│   │   └── task.routes.js
│   ├── middlewares/
│   │   ├── authenticate.js
│   │   ├── validateTask.js
│   │   └── errors.js
│   ├── controllers/
│   │   └── task.controller.js
│   ├── services/
│   │   └── task.service.js
│   ├── utils/
│   │   └── ApiError.js
│   └── db/
│       ├── pool.js
│       ├── transaction.js
│       └── tasks.js
└── tests/
    └── tasks.test.js
```

Create files when they have a job to do. Group related actions for one resource in the same file at each layer. Use a singular resource name for `task.routes.js`, `task.controller.js`, and `task.service.js`. Use the plural table name for `db/tasks.js`.

| Location | What belongs here |
| --- | --- |
| `server.js` | Load configuration, initialize dependencies, start listening, and close resources on shutdown. |
| `src/app.js` | Assemble the app, supply dependencies, register middleware and routes, then install the fallback and error handlers. Only the entry point calls `listen()`. |
| `config/` | Read and validate environment settings, define defaults, and report missing keys without printing their values. |
| `routes/` | Declare the HTTP method, path, ordered middleware, and named controller. Keep handler implementations in their own modules. |
| `middlewares/` | Handle reusable request concerns such as authentication, validation, upload limits, rate limits, and error responses. |
| `controllers/` | Read validated input and trusted identity, call the service, and send the HTTP status, headers, cookies, and response body. |
| `services/` | Apply permissions and business rules, coordinate database operations, own transactions, and return the result or raise a meaningful error. |
| `utils/` | Share small helpers used across features. Keep business rules in the service that owns them. |
| `src/db/` | Manage connections and transactions. Group parameterized SQL by resource in files such as `tasks.js`. Return rows, IDs, counts, or an explicit missing result. |
| `backend/db/` | Keep the database definition, migrations, and seed data according to the project's schema workflow. |
| `tests/` | Verify observable behavior, failure paths, and data integrity. |

If a project already uses `repositories/task.repository.js`, put task queries there and keep `src/db/` for connection and transaction helpers. Use a single home for each query. Likewise, reuse an existing `validators/` folder for schemas and `views/` for public response shapes.

## 3. Keep code easy to read

- In JavaScript, use ES modules, two-space indentation, single quotes, and semicolons. Use `async` and `await` for asynchronous work.
- Use `camelCase` for functions and variables, `PascalCase` for classes, and `snake_case` for SQL names. Preserve the established API field names.
- Name functions after actions, such as `listTasks`, `findOwnedTask`, or `updateTaskTitle`. Avoid vague names like `processData` or `handleRequest`.
- Prefer named function declarations for exported handlers. Use `const` by default, early returns for failed checks, and an options object when positional arguments are easy to mix up.
- Give each function one clear job. Extract a helper when it explains a decision or removes repeated behavior. Keep feature-specific helpers near their callers.
- Avoid generic CRUD classes, hidden dispatch, and wrappers that make the reader guess which arguments reach a handler. Introduce dependencies only when they solve a concrete problem.
- Comment on **why** a lock, ordering constraint, or unusual rule exists. Let clear names explain routine operations.

## 4. Follow one request through the layers

Suppose an authenticated user can rename a task they own. The authentication middleware supplies `req.userId`. The validator checks the ID and supplies a trimmed, nonempty title. The example assumes Express 5, a pool supplied through `app.locals.pool`, and a shared `ApiError` handled by the app.

```js
// routes/task.routes.js
import { Router } from 'express';
import authenticate from '../middlewares/authenticate.js';
import { validateRenameTask } from '../middlewares/validateTask.js';
import { renameTask } from '../controllers/task.controller.js';

const router = Router();

router.patch('/tasks/:id/title', authenticate, validateRenameTask, renameTask);

export default router;
```

```js
// controllers/task.controller.js
import { renameOwnedTask } from '../services/task.service.js';

export async function renameTask(req, res) {
  const task = await renameOwnedTask(req.app.locals.pool, {
    taskId: req.params.id,
    userId: req.userId,
    title: req.body.title,
  });

  res.status(200).json(task);
}
```

```js
// services/task.service.js
import { updateTaskTitle } from '../db/tasks.js';
import { ApiError } from '../utils/ApiError.js';

export async function renameOwnedTask(pool, { taskId, userId, title }) {
  const task = await updateTaskTitle(pool, { taskId, userId, title });
  if (!task) {
    throw new ApiError(404, 'TASK_NOT_FOUND', 'Task not found.');
  }

  return task;
}
```

```js
// db/tasks.js
export async function updateTaskTitle(db, { taskId, userId, title }) {
  const { rows } = await db.query(
    `UPDATE tasks SET title = $3
     WHERE id = $1 AND owner_id = $2
     RETURNING id, title`,
    [taskId, userId, title],
  );
  return rows[0];
}
```

The ownership check and update happen in one statement. A missing task and a task owned by someone else both return `404`. Test both cases and confirm that the other user's title stays unchanged.

## 5. Protect the request and response

- Validate path parameters, query strings, bodies, and uploads at the boundary. Use the project's validation library consistently. Pass the parsed values forward and allow only the fields the caller can change.
- Authenticate protected requests before expensive work. Derive identity and privileges from verified server-side context. Check ownership and permission for the specific action in the service or its scoped query.
- Keep Express objects out of services and database functions. Pass explicit values and dependencies. Background jobs should be able to call the same service.
- Select public response fields deliberately. Keep private columns, tokens, internal flags, SQL errors, and stack traces out of responses. Keep credentials and sensitive payloads out of logs and source control.
- Use the project's error format and status codes consistently. Handle expected failures with a named error and a safe message. Send unexpected failures through the central error handler. Catch locally only when adding useful context, recovering, or releasing resources.
- Keep request size limits, rate limits, cookie settings, and origin checks intact when reorganizing routes. Test middleware order when it affects behavior.

## 6. Keep database changes correct

- Parameterize SQL values. Allowlist dynamic identifiers such as sort columns. Select only required columns and check the result of writes.
- For list endpoints, bound the page size and use a stable sort order. Fetch related data in a single query or a batch when possible.
- Enforce durable rules with database constraints where possible. A preliminary existence check alone cannot prevent concurrent duplicates.
- Prefer a single conditional write when it expresses the rule. When several changes must succeed together, start one transaction in the service and pass the same client to every participating database function.
- Use the shared transaction helper to commit on success, roll back on failure, and release the client in all cases. Discard a connection if rollback fails.
- For competing writes, identify the shared resource, lock in a consistent order when needed, and recheck the relevant state after acquiring the lock. Define what a repeated request should return.
- Keep transactions short. Keep slow network calls outside database locks. Send success responses, set success cookies, and publish notifications only after commit.

## 7. Verify before handing back

- [ ] Trace the changed endpoint from its route to the database. Each decision has a clear owner.
- [ ] Test the success response, invalid input, missing data, and applicable authentication, ownership, and conflict cases.
- [ ] For multi-step writes, verify rollback leaves no partial changes. For competing requests, test them concurrently and check the final database state.
- [ ] Run the relevant tests with isolated data. Use the actual database engine for SQL, constraint, and locking behavior.
- [ ] Review the diff for unrelated changes, stale imports, duplicated logic, exposed private fields, and accidental contract changes.
- [ ] Update documentation and example configuration when behavior or setup changes. Report what changed, which checks ran, and anything left unverified.
