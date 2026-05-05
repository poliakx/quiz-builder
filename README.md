# Quiz Builder

A full-stack quiz management application. Create quizzes with true/false, short-answer, and multiple-choice questions, then browse and review them in a clean web UI.

---

## Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Backend   | Node.js, Express 4, TypeScript 5                |
| ORM       | Prisma 5 with SQLite                            |
| Frontend  | Next.js 14 (App Router), React 18, TypeScript 5 |
| Styling   | Tailwind CSS 3                                  |
| Dev tools | ts-node-dev (backend hot reload)                |

---

## Project Structure

```
quiz-builder/
├── backend/      Express API (port 4000)
└── frontend/     Next.js app (port 3000)
```

---

## Backend Setup

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

`.env` (defaults):

```env
PORT=4000
DATABASE_URL="file:./dev.db"
NODE_ENV=development
```

### 3. Run database migration

```bash
npm run prisma:migrate
```

Creates `prisma/dev.db` and applies all migrations. Run this once on first setup and again whenever the schema changes.

To regenerate the Prisma client after manual schema edits:

```bash
npm run prisma:generate
```

### 4. Start the dev server

```bash
npm run dev
```

API is available at `http://localhost:4000`. Hot reload is enabled via `ts-node-dev`.

### 5. Build for production

```bash
npm run build
npm start
```

---

## Frontend Setup

### 1. Install dependencies

```bash
cd frontend
npm install
```

### 2. Configure environment

```bash
cp .env.local.example .env.local
```

`.env.local` (defaults):

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Change `NEXT_PUBLIC_API_URL` if the backend runs on a different host or port.

### 3. Start the dev server

```bash
npm run dev
```

App is available at `http://localhost:3000`.

### 4. Build for production

```bash
npm run build
npm start
```

---

## Database Migration

Migrations live in `backend/prisma/migrations/`. Prisma handles applying them in order.

```bash
# Apply all pending migrations (and create the DB file if it doesn't exist)
cd backend
npm run prisma:migrate

# After editing schema.prisma, create a new migration
npx prisma migrate dev --name <migration-name>
```

The SQLite database file (`prisma/dev.db`) is excluded from version control via `.gitignore`.

---

## API Endpoints

Base URL: `http://localhost:4000`

### Health

| Method | Path      | Description         |
|--------|-----------|---------------------|
| GET    | /health   | Server health check |

**Response:**
```json
{ "success": true, "message": "Server is running", "timestamp": "..." }
```

---

### Quizzes

| Method | Path           | Status | Description                          |
|--------|----------------|--------|--------------------------------------|
| POST   | /quizzes       | 201    | Create a new quiz                    |
| GET    | /quizzes       | 200    | List all quizzes (summary view)      |
| GET    | /quizzes/:id   | 200    | Get a single quiz with all questions |
| DELETE | /quizzes/:id   | 200    | Delete a quiz (cascades to questions)|

---

### POST /quizzes — Request Body

```json
{
  "title": "My Quiz",
  "questions": [
    {
      "text": "Is the sky blue?",
      "type": "BOOLEAN",
      "correctBoolean": true
    },
    {
      "text": "What is the capital of France?",
      "type": "INPUT",
      "answerText": "Paris"
    },
    {
      "text": "Which are primary colours?",
      "type": "CHECKBOX",
      "options": [
        { "text": "Red",    "isCorrect": true  },
        { "text": "Green",  "isCorrect": false },
        { "text": "Blue",   "isCorrect": true  }
      ]
    }
  ]
}
```

**Question type requirements:**

| Type     | Required fields                            |
|----------|--------------------------------------------|
| BOOLEAN  | `correctBoolean` (boolean)                 |
| INPUT    | `answerText` (non-empty string)            |
| CHECKBOX | `options` (≥ 2 items, ≥ 1 `isCorrect: true`) |

---

### GET /quizzes — Response

```json
{
  "success": true,
  "data": [
    {
      "id": "clxyz...",
      "title": "My Quiz",
      "numberOfQuestions": 3,
      "createdAt": "2026-05-05T00:00:00.000Z"
    }
  ]
}
```

---

### GET /quizzes/:id — Response

```json
{
  "success": true,
  "data": {
    "id": "clxyz...",
    "title": "My Quiz",
    "createdAt": "2026-05-05T00:00:00.000Z",
    "questions": [
      {
        "id": "clabc...",
        "quizId": "clxyz...",
        "text": "Is the sky blue?",
        "type": "BOOLEAN",
        "correctBoolean": true,
        "answerText": null,
        "options": []
      }
    ]
  }
}
```

---

### Error Responses

All errors use a consistent shape:

```json
{ "success": false, "message": "Human-readable description" }
```

| Status | When                                             |
|--------|--------------------------------------------------|
| 400    | Validation failure (missing fields, wrong types) |
| 404    | Quiz not found                                   |
| 409    | Unique constraint violation                      |
| 500    | Unexpected server error                          |

In `NODE_ENV=development`, a `stack` field is also included in 500 responses.

---

## Creating a Sample Quiz (Manual — cURL)

With the backend running on port 4000:

```bash
curl -s -X POST http://localhost:4000/quizzes \
  -H "Content-Type: application/json" \
  -d '{
    "title": "General Knowledge",
    "questions": [
      {
        "text": "Is the Earth flat?",
        "type": "BOOLEAN",
        "correctBoolean": false
      },
      {
        "text": "What is 2 + 2?",
        "type": "INPUT",
        "answerText": "4"
      },
      {
        "text": "Which of these are planets?",
        "type": "CHECKBOX",
        "options": [
          { "text": "Mars",  "isCorrect": true  },
          { "text": "Sun",   "isCorrect": false },
          { "text": "Earth", "isCorrect": true  }
        ]
      }
    ]
  }'
```

A Postman collection is also available at `backend/postman/quiz-builder.postman_collection.json`.

---

## Known Limitations

- **SQLite only** — the Prisma schema uses `provider = "sqlite"`. Prisma does not support native enums with SQLite, so `QuestionType` is stored as a plain `String` in the database. The TypeScript enum lives in `backend/src/types/enums.ts` and is enforced at the application layer only.
- **No authentication** — all endpoints are public. Any user can create or delete any quiz.
- **No quiz attempts / scoring** — the app only manages quiz definitions. There is no concept of a user taking a quiz or receiving a score.
- **No pagination** — `GET /quizzes` returns all quizzes in a single response. Performance will degrade with very large datasets.
- **No edit endpoint** — quizzes cannot be updated after creation. To change a quiz, delete it and recreate it.
- **`window.confirm` for delete** — the frontend uses the browser's native confirm dialog. This is not customisable and may be blocked in some embedded contexts.
