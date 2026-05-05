# Quiz Builder — Backend

Express + TypeScript + Prisma + SQLite API.

## Install

```bash
cd backend
npm install
```

## Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

`.env` values:

```
PORT=3000
DATABASE_URL="file:./dev.db"
NODE_ENV=development
```

## Migrate database

```bash
npm run prisma:migrate
```

This creates `prisma/dev.db` and applies all migrations.

To regenerate the Prisma client after schema changes:

```bash
npm run prisma:generate
```

## Start dev server

```bash
npm run dev
```

Server starts at `http://localhost:4000` with hot reload.

## Build & run production

```bash
npm run build
npm start
```

---

## API Endpoints

### Health

| Method | Path      | Description        |
|--------|-----------|--------------------|
| GET    | /health   | Server health check |

### Quizzes

| Method | Path           | Status | Description                    |
|--------|----------------|--------|--------------------------------|
| POST   | /quizzes       | 201    | Create a quiz                  |
| GET    | /quizzes       | 200    | List all quizzes (summary)     |
| GET    | /quizzes/:id   | 200    | Get full quiz with questions   |
| DELETE | /quizzes/:id   | 200    | Delete a quiz                  |

---

### POST /quizzes

**Body:**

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
        { "text": "Red",   "isCorrect": true  },
        { "text": "Green", "isCorrect": false },
        { "text": "Blue",  "isCorrect": true  }
      ]
    }
  ]
}
```

**Question types:**

| Type      | Required fields                          |
|-----------|------------------------------------------|
| BOOLEAN   | `correctBoolean` (boolean)               |
| INPUT     | `answerText` (string)                    |
| CHECKBOX  | `options` (min 2, at least 1 correct)    |

---

### GET /quizzes

Returns a summary list:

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

### GET /quizzes/:id

Returns full quiz with all questions and options.

---

### DELETE /quizzes/:id

```json
{ "success": true, "message": "Quiz deleted successfully" }
```

Cascade deletes all questions and options for that quiz.

---

## Error responses

All errors return:

```json
{ "success": false, "message": "..." }
```

| Code | Meaning                  |
|------|--------------------------|
| 400  | Validation error         |
| 404  | Quiz not found           |
| 409  | Unique constraint failed |
| 500  | Internal server error    |
