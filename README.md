# DevCollab — AI Developer Workspace

DevCollab brings code review, sandbox execution and developer learning resources into one focused workspace.

## Product modules

- **Overview:** product dashboard and quick actions.
- **Code Studio:** Monaco editor, JavaScript/Python/Java/C++ starter templates, AI review modes and custom test cases.
- **AI Review:** Gemini-powered summary, bug and edge-case review, complexity notes, improvement guidance and suggested corrected code.
- **Test Lab:** server-side execution through the Wandbox sandbox with stdin/stdout/stderr, compilation output and expected-output comparison.
- **Learning Hub:** searchable and filterable tutorials, practice links and official documentation across frontend, backend, DSA, databases, CS fundamentals, DevOps and security.
- **Progress controls:** mark resources complete and bookmark resources during the current browser session.

## Stack

Next.js 16 App Router, TypeScript, React 19.2, Redux Toolkit, Framer Motion, Tailwind CSS, Monaco Editor, Zod and Lucide React.

## Local development

Requirements: Node.js 20.9+ (Next.js 16).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Environment variables

- `GEMINI_API_KEY`: server-only Gemini API key used by `/api/review`.
- `WANDBOX_API_URL` (optional): override the Wandbox API base URL. Defaults to `https://wandbox.org/api`.

Never prefix secrets with `NEXT_PUBLIC_`. Do not commit `.env.local`.

## Production build

```bash
npm install
npm run build
npm start
```

For Render, create a **Web Service** connected to this repository and select the `main` branch.

- Runtime: Node
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Environment: add `GEMINI_API_KEY` in Render's Environment settings.

## API endpoints

### POST `/api/review`

JSON body: `{ "code": "...", "language": "python", "reviewType": "Debug & explain" }`.

### POST `/api/execute`

JSON body: `{ "code": "...", "language": "python", "testCases": [{ "id": 1, "input": "1 2", "expected": "3" }] }`.

Execution is performed by an external sandbox provider. User code and test input are sent to that provider. Do not submit credentials, secrets or private source code.

## Important deployment note

The Next.js migration and subsequent API compatibility fixes are on `main`. Configure `GEMINI_API_KEY` on the Render service and redeploy after pulling the latest commit.
