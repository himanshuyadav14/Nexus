# Nexus

**Collaborative workspace for modern teams** — projects, Kanban tasks, documents, realtime chat, and AI assistance in one place.

Live demo: [nexus-partner.vercel.app](https://nexus-partner.vercel.app)  
API: [nexus-yhpw.onrender.com](https://nexus-yhpw.onrender.com)

---

## Features

- **Auth** — Register, login, forgot/reset password; JWT in HttpOnly cookies
- **Workspaces** — Multi-workspace switcher, settings, Cloudinary logos
- **Members & invites** — Owner / Admin / Member roles, invite links, accept flow
- **Projects** — Create, star, archive, soft/hard delete
- **Tasks** — Kanban (dnd-kit) + list views, priorities, labels, assignees, due dates
- **Comments** — Mentions (`@user` / `@Everyone`), image attachments, linkify
- **Documents** — TipTap rich text editor with debounced autosave + AI toolbar
- **Files** — Upload & gallery via Cloudinary
- **Chat** — Realtime Socket.io chat with `@` people, `#` projects, `!` tasks
- **Notifications** — Assignments, invites, comment & chat mentions
- **Search** — ⌘K command palette across projects, tasks, docs
- **AI** — Gemini (or OpenAI / Claude) for task descriptions & doc assist
- **Dashboard** — Stats, charts, my tasks, overdue / upcoming widgets

---

## Tech stack

| Layer | Stack |
|--------|--------|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind, TanStack Query, Zustand, TipTap |
| Backend | Node.js, Express 5, TypeScript, Mongoose, Socket.io, Zod |
| Data / media | MongoDB, Cloudinary |
| AI | Gemini / OpenAI / Claude |
| Deploy | Vercel (client) · Render (API) · MongoDB Atlas |

---

## Repo structure

```text
Nexus/
├── nexus-client/     # Next.js frontend
├── nexus-server/     # Express API + Socket.io
└── nexus_architecture.md
```

---

## Local setup

### Prerequisites

- Node.js 20+
- MongoDB (local or Atlas)
- Cloudinary account (uploads)
- Optional: Gemini / OpenAI key for AI features

### 1. Backend

```bash
cd nexus-server
cp .env.example .env
# Fill MONGODB_URI, JWT_SECRET, CLIENT_URL, Cloudinary, AI keys…
npm install
npm run dev
```

API runs at `http://localhost:8000`.

### 2. Frontend

```bash
cd nexus-client
cp .env.example .env.local
```

Set:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

```bash
npm install
npm run dev
```

App runs at `http://localhost:3000`.

---

## Environment variables

### Server (`nexus-server/.env`)

| Variable | Description |
|----------|-------------|
| `PORT` | API port (default `8000`) |
| `NODE_ENV` | `development` / `production` |
| `MONGODB_URI` | Mongo connection string |
| `JWT_SECRET` | Cookie signing secret |
| `JWT_EXPIRES_IN` | e.g. `7d` |
| `CLIENT_URL` | Frontend origin (CORS + cookies) |
| `CLOUDINARY_*` | Cloud name, API key, secret |
| `AI_PROVIDER` | `gemini` / `openai` / `claude` |
| `GEMINI_API_KEY` / `OPENAI_API_KEY` / `CLAUDE_API_KEY` | Provider keys |
| `SMTP_*` | Optional email (invites / reset) |

### Client (`nexus-client/.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | API base including `/api` |

Production example:

```env
NEXT_PUBLIC_API_URL=https://nexus-yhpw.onrender.com/api
```

On the server, set `CLIENT_URL` to your Vercel URL and `NODE_ENV=production` so cookies use `SameSite=None; Secure`.

---

## Scripts

**Server**

```bash
npm run dev      # nodemon
npm run build    # tsc → dist/
npm start        # node dist/index.js
```

**Client**

```bash
npm run dev
npm run build
npm start
```

---

## Deploy

1. **MongoDB Atlas** — cluster + connection string  
2. **Render** — Web Service, root `nexus-server`, build `npm install && npm run build`, start `npm start`  
3. **Vercel** — root `nexus-client`, env `NEXT_PUBLIC_API_URL=https://<api>/api`  
4. Set Render `CLIENT_URL` to the Vercel URL and redeploy the API  

---

## License

Private / portfolio project — all rights reserved.
