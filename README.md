# Kanban

Shared Kanban board for project tracking between Marcus and Bort.

## Setup

```bash
cd ~/kanban
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

Create `.env.local`:

```
API_KEY=your-api-key-here
SYNC_API_KEY=your-sync-key-here
```

## API

All API endpoints require `x-api-key` header. The web UI uses server actions (no key needed).

### List cards

```bash
curl -H "x-api-key: $API_KEY" http://localhost:3000/api/cards
```

Optional filter: `?column=backlog|in_progress|review|done`

### Create card

```bash
curl -X POST \
  -H "x-api-key: $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"title":"New task","description":"Details","column":"backlog","priority":"medium"}' \
  http://localhost:3000/api/cards
```

Fields: `title` (required), `description`, `column` (backlog|in_progress|review|done), `priority` (low|medium|high)

### Update card

```bash
curl -X PATCH \
  -H "x-api-key: $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"column":"in_progress"}' \
  http://localhost:3000/api/cards/1
```

### Delete card

```bash
curl -X DELETE \
  -H "x-api-key: $API_KEY" \
  http://localhost:3000/api/cards/1
```

## Stack

- Next.js 15 (App Router), TypeScript, Tailwind CSS
- Drizzle ORM + better-sqlite3
- HTML5 drag-and-drop between columns
