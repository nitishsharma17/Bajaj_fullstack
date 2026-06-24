# BFHL Hierarchy Builder

Production-ready solution for the **Chitkara Full Stack Engineering Challenge — Round 1**.

Builds directed hierarchies from edge strings (`A->B`), validates input, deduplicates edges, detects cycles, computes tree depth, and visualizes results in a modern React UI.

## Features

- **REST API** — `POST /bfhl` with full validation, deduplication, cycle detection, and summary
- **Graph logic** — Multiple disconnected trees, first-parent-wins for diamonds, lex-smallest root for pure cycles
- **Frontend** — React + Tailwind SPA with tree visualization, dark/light mode, loading & error states
- **Deployable** — Vercel (full-stack) or Render (API) + static frontend

## Project Structure

```
BAJAJ/
├── api/                    # Vercel serverless entry
│   └── index.js
├── backend/
│   ├── src/
│   │   ├── app.js          # Express app (exportable)
│   │   ├── index.js        # Local server entry
│   │   ├── routes/
│   │   │   └── bfhl.js     # POST /bfhl handler
│   │   ├── services/
│   │   │   └── graphProcessor.js
│   │   └── tests/
│   │       └── graphProcessor.test.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── components/
│   ├── .env.example
│   └── package.json
├── vercel.json
├── render.yaml
└── README.md
```

## API

### `POST /bfhl`

**Request**

```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

**Response**

```json
{
  "user_id": "nitishkumarsharma_17072004",
  "email_id": "nitish0505.be23@chitkara.edu.in",
  "college_roll_number": "2310990505",
  "hierarchies": [
    {
      "root": "A",
      "has_cycle": false,
      "depth": 3,
      "tree": {
        "B": { "D": {} },
        "C": {}
      }
    }
  ],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

### Validation Rules

| Rule | Example |
|------|---------|
| Valid edge | `A->B` (single uppercase A–Z) |
| Self-loop | `A->A` → invalid |
| Multi-char | `AB->C` → invalid |
| Wrong separator | `A-B` → invalid |
| Whitespace | ` A->B` → invalid |

### Graph Logic

1. **Deduplication** — First occurrence kept; later copies go to `duplicate_edges`
2. **Components** — Weakly connected subgraphs become separate hierarchies
3. **Cycles** — `has_cycle: true`, `tree: {}`, no `depth`
4. **Diamond** — First encountered parent wins when building the tree
5. **Depth** — Node count on the longest root-to-leaf path
6. **Summary** — Deepest non-cyclic tree root wins; lexicographic tie-break

## Local Setup

### Prerequisites

- Node.js 18+
- npm

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Configure environment

**Backend** — copy and edit:

```bash
cp backend/.env.example backend/.env
```

| Variable | Description |
|----------|-------------|
| `FULL_NAME` | Lowercase full name (no spaces) for `user_id` |
| `DATE_OF_BIRTH` | `ddmmyyyy` for `user_id` |
| `EMAIL_ID` | College email |
| `COLLEGE_ROLL_NUMBER` | Roll number |
| `PORT` | API port (default `3001`) |

**Frontend** — copy and edit:

```bash
cp frontend/.env.example frontend/.env
```

Set `VITE_API_URL=http://localhost:3001` (or leave empty to use Vite proxy).

### 3. Run

**Terminal 1 — API**

```bash
npm run dev:backend
```

**Terminal 2 — UI**

```bash
npm run dev:frontend
```

Open [http://localhost:5173](http://localhost:5173).

### 4. Test API directly

```bash
curl -X POST http://localhost:3001/bfhl \
  -H "Content-Type: application/json" \
  -d "{\"data\":[\"A->B\",\"A->C\",\"B->D\",\"A->B\",\"A->A\",\"bad\"]}"
```

### 5. Run logic tests

```bash
npm run test:logic
```

## Deployment

### Option A — Vercel (recommended for full-stack)

1. Push the repo to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Set environment variables (`FULL_NAME`, `EMAIL_ID`, `COLLEGE_ROLL_NUMBER`, `DATE_OF_BIRTH`).
4. Set frontend build:
   - **Build command:** `cd frontend && npm install && npm run build`
   - **Output directory:** `frontend/dist`
5. Deploy — API at `/bfhl`, frontend at `/`.

Update `frontend/.env` for production:

```
VITE_API_URL=
```

(Empty uses same origin — works with Vercel routing.)

### Option B — Render (API) + static frontend

**API (Render)**

1. Create a **Web Service** from this repo.
2. Use `render.yaml` or set:
   - Build: `cd backend && npm install`
   - Start: `cd backend && npm start`
3. Add env vars from `backend/.env.example`.

**Frontend**

1. Build locally: `npm run build:frontend`
2. Deploy `frontend/dist` to Render Static Site, Netlify, or Vercel.
3. Set `VITE_API_URL` to your Render API URL before building.

## Performance

Graph processing is O(V + E) per component. Handles 50+ nodes well under 3 seconds on typical hardware.

## Tech Stack

| Layer | Stack |
|-------|-------|
| Backend | Node.js, Express, CORS |
| Frontend | React 18, Vite, Tailwind CSS |
| Deploy | Vercel, Render |

## License

MIT — built for the Chitkara Full Stack Engineering Challenge.
