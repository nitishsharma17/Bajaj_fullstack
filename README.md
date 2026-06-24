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

## Deployment on Vercel (recommended)

Everything — **API + frontend** — deploys from one Vercel project.

### Step 1 — Push to GitHub

Repo: [github.com/nitishsharma17/Bajaj_fullstack](https://github.com/nitishsharma17/Bajaj_fullstack)

### Step 2 — Import on Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import **Bajaj_fullstack** from GitHub
3. Use these settings (or leave defaults — `vercel.json` overrides them):

| Setting | Value |
|---------|--------|
| **Framework Preset** | **Other** (not Node, not Express) |
| **Root Directory** | `./` |
| **Build Command** | `npm run build --prefix frontend` |
| **Output Directory** | `frontend/dist` |
| **Install Command** | `npm install --prefix frontend` |

> **Important:** Do **not** add a `PORT` env var on Vercel. Do **not** use the dual-service (frontend + Express backend) preset — the API runs as serverless functions in the `api/` folder.

If a previous deploy failed with *"No entrypoint found"*, delete the project and re-import, or go to **Settings → General → Framework** and set it to **Other**, then redeploy.

### Step 3 — Add Environment Variables

In **Project → Settings → Environment Variables**, add:

| Name | Value |
|------|-------|
| `FULL_NAME` | `nitishkumarsharma` |
| `EMAIL_ID` | `nitish0505.be23@chitkara.edu.in` |
| `COLLEGE_ROLL_NUMBER` | `2310990505` |
| `DATE_OF_BIRTH` | `17072004` |

Apply to **Production**, **Preview**, and **Development**.

### Step 4 — Deploy

Click **Deploy**. After ~1–2 minutes you get:

| URL | Purpose |
|-----|---------|
| `https://your-app.vercel.app` | Frontend UI |
| `https://your-app.vercel.app/bfhl` | API endpoint (evaluator calls this) |
| `https://your-app.vercel.app/health` | Health check |

### Step 5 — Submission form

| Field | Value |
|-------|-------|
| **API base URL** | `https://your-app.vercel.app` |
| **Frontend URL** | `https://your-app.vercel.app` |
| **GitHub repo** | `https://github.com/nitishsharma17/Bajaj_fullstack` |

### Test deployed API

```bash
curl -X POST https://your-app.vercel.app/bfhl \
  -H "Content-Type: application/json" \
  -d "{\"data\":[\"A->B\",\"A->C\",\"B->D\"]}"
```

### How it works

- `api/bfhl.js` — serverless function (CORS enabled)
- `vercel.json` — rewrites `/bfhl` → `/api/bfhl`, serves `frontend/dist`
- Frontend calls same-origin `/bfhl` (no `VITE_API_URL` needed on Vercel)

### Option B — Render (API only)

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
