# Nexus — Final Architecture (v3.1)

> **Version**: 3.1 — Consistency Pass  
> **Author**: Senior Solution Architect  
> **Date**: July 2026  
> **Goal**: Ship a production-quality, recruiter-impressive MERN SaaS in **12 days**

---

## Table of Contents

1. [Final Feature List — MVP](#1-final-feature-list--mvp)
2. [V2 Scope (Post-Portfolio)](#2-v2-scope-post-portfolio)
3. [User Roles & Permissions](#3-user-roles--permissions)
4. [Estimated Development Order](#4-estimated-development-order)
5. [Estimated Timeline — 12 Days](#5-estimated-timeline--12-days)
6. [Folder Structure — Frontend](#6-folder-structure--frontend)
7. [Folder Structure — Backend](#7-folder-structure--backend)
8. [Database Collections](#8-database-collections)
9. [API Modules](#9-api-modules)
10. [Authentication Flow](#10-authentication-flow)
11. [State Management](#11-state-management)
12. [Validation Strategy](#12-validation-strategy)
13. [API Response Standard](#13-api-response-standard)
14. [File Upload Strategy](#14-file-upload-strategy)
15. [AI Integration Strategy](#15-ai-integration-strategy)
16. [Pagination Strategy](#16-pagination-strategy)
17. [Delete Strategy (Hard vs Soft)](#17-delete-strategy-hard-vs-soft)
18. [Security — Pragmatic Approach](#18-security--pragmatic-approach)
19. [Deployment Strategy](#19-deployment-strategy)
20. [Landing Page Structure](#20-landing-page-structure)
21. [README Structure](#21-readme-structure)
22. [What Was Trimmed & Why](#22-what-was-trimmed--why)

---

## 1. Final Feature List — MVP

> Everything below ships in 12 days. This list is locked.

---

### Authentication
- [x] Register (name, email, password)
- [x] Login / Logout
- [x] Forgot Password (token-based reset link, returned in API response — no email needed for demo)
- [x] Reset Password (token-validated, 1hr expiry)
- [x] JWT stored in HttpOnly cookie (7-day expiry)
- [x] Protected routes via Next.js `middleware.ts`

---

### Workspace
- [x] Create workspace (name, description, logo via Cloudinary)
- [x] Switch between multiple workspaces (workspace switcher in sidebar)
- [x] Workspace settings page (rename, change logo)
- [x] Delete workspace (Owner only, with confirm dialog)

---

### Member Management
- [x] Invite member by email → generates a unique token link (copied to clipboard — no SMTP)
- [x] Accept invitation via `/invite/[token]` page
- [x] Assign roles: Owner / Admin / Member
- [x] Remove member from workspace
- [x] Pending invitations list with revoke option

---

### Projects
- [x] Create project (name, description, emoji icon, color)
- [x] List projects in sidebar (emoji + color indicator)
- [x] Edit project details
- [x] **Archive project** — soft delete (hidden from active list, restorable)
- [x] Delete project — hard delete (permanent)
- [x] **Star / Favorite project** — pinned to top of sidebar
- [x] Archived projects view (separate list)
- [x] **Simple pagination** on projects list

---

### Tasks
- [x] Create task (title, description, assignee, priority, due date, status, label)
- [x] Edit task (via detail panel)
- [x] Delete task — hard delete
- [x] **Kanban board view** (drag-and-drop columns by status via `@dnd-kit`)
- [x] **List view** (table-style rows)
- [x] Task statuses: `Todo` / `In Progress` / `In Review` / `Done` / `Cancelled`
- [x] Task priority: `Low` / `Medium` / `High` / `Urgent`
- [x] **Task Labels**: `Frontend` / `Backend` / `Bug` / `Feature` / `Research` / `Urgent`
- [x] Assign task to workspace member
- [x] Due date with overdue visual indicator (red badge if past due)
- [x] Task detail slide-in panel
- [x] **Simple pagination** on task list view

---

### Rich Text Documents
- [x] Create / rename / delete documents per project — hard delete
- [x] **TipTap editor — 8 extensions only:**
  - Heading (H1, H2, H3)
  - Bold
  - Italic
  - Underline
  - Bullet List
  - Ordered List (Numbered)
  - Code (inline code block)
  - Blockquote
- [x] Fixed toolbar above editor (no floating, no slash commands)
- [x] **AI Toolbar button** in editor toolbar — opens AI action menu
- [x] Auto-save on content change (debounced 1.5s, PATCH `/content`)
- [x] Flat document list per project (no nesting)
- [x] **Simple pagination** on document list

---

### File Uploads
- [x] Upload files per project (Multer → Cloudinary, key never on client)
- [x] File gallery grid per project
- [x] Delete file — hard delete (removes from Cloudinary + MongoDB)
- [x] Max 10MB per file (client + server validation)
- [x] Allowed types: `jpg, jpeg, png, gif, webp, pdf, docx, xlsx, txt, md, zip`

---

### Activity Feed
- [x] Per-workspace activity feed
- [x] Per-project activity feed
- [x] **Hard cap: 50 most recent records** (no pagination — it's a feed, not a log)
- [x] Activity types: `task_created`, `task_updated`, `task_status_changed`, `task_assigned`, `task_deleted`, `doc_created`, `doc_updated`, `file_uploaded`, `file_deleted`, `member_joined`, `member_removed`, `project_created`, `project_archived`

---

### Notifications
- [x] In-app notifications only (no email, no push)
- [x] Generated on: task assigned to you, invitation accepted in your workspace
- [x] Bell icon with unread count badge
- [x] Notification dropdown panel
- [x] Mark single as read / Mark all as read
- [x] Delete notification — hard delete
- [x] Click → navigate to relevant entity

---

### Dashboard
- [x] **Stats Cards** (4 cards):
  - Total Tasks in workspace
  - Completed Tasks
  - In-Progress Tasks
  - Overdue Tasks
- [x] **Recent Projects** — last 4 accessed or created
- [x] **My Tasks Widget** — tasks assigned to me (due soonest first, max 5)
- [x] **Recent Activity Widget** — last 10 workspace events
- [x] **Upcoming Deadlines** — tasks due in the next 7 days (max 5, sorted by due date)
- [x] **Overdue Tasks** — tasks past due date and not done (max 5)
- [x] **Quick Actions bar**: Create Task, Create Project, Open Command Palette

---

### Global Search
- [x] Searches across: **Projects, Tasks, Documents** (Files excluded)
- [x] Results grouped by type: `Projects (n)` / `Tasks (n)` / `Documents (n)`
- [x] `$regex` search with `workspaceId` compound filter on `name`/`title` fields (case-insensitive)
- [x] Results grouped by type: `Projects (n)` / `Tasks (n)` / `Documents (n)`
- [x] Recent searches cached in `localStorage` (last 5)
- [x] Keyboard navigable (↑↓ navigate, Enter to select, Esc to close)
- [x] Search triggered from Command Palette (`/api/search?q=&workspaceId=`)

---

### Command Palette (Ctrl + K)

- [x] **Quick Actions** (top section):
  - `Create Task` — opens create task dialog (pre-fills current project if in project context)
  - `Create Project` — opens create project dialog
  - `Create Document` — opens create document dialog
  - `Go to Dashboard` — navigates to workspace dashboard
- [x] **Search** (type to filter):
  - `Search Projects` — filters project results
  - `Search Tasks` — filters task results
  - `Search Documents` — filters document results
- [x] **Navigation shortcuts**:
  - Go to Settings
  - Go to Profile
  - Toggle Dark Mode
  - Logout
- [x] Keyboard navigable (↑↓ + Enter)
- [x] Opens via `Ctrl+K` / `Cmd+K` globally
- [x] Grouped sections with section headers

---

### Error Pages
- [x] **404 Not Found** — with illustration + back to home button
- [x] **500 Internal Server Error** — with refresh button
- [x] **401 Unauthorized** — not logged in, redirect prompt
- [x] **403 Forbidden** — logged in but insufficient permissions, with context message
- [x] All pages styled consistently, not default browser error pages

---

### UX Polish — Non-Negotiable
- [x] **Dark Mode** — via `next-themes` + Tailwind `dark:` classes, toggle in Command Palette
- [x] **Loading Skeletons** — on ALL data-fetching views, NO spinners
- [x] **Empty States** — on EVERY zero-data view:
  - No Projects
  - No Tasks
  - No Documents
  - No Files
  - No Notifications
  - No Activity
  - No Search Results
- [x] **Toast Notifications** — on every mutation (success, error, info) via `sonner`
- [x] **Breadcrumb navigation** — on all project sub-pages
- [x] **User Avatar Dropdown** — profile link, settings, logout, theme toggle
- [x] **Keyboard Shortcuts help modal** — press `?` to open
- [x] **Optimistic UI updates** — task status change, Kanban drag-and-drop, star toggle
- [x] **Confirm dialogs** — on all destructive actions (delete workspace, delete project, remove member)
- [x] **Responsive layout** — sidebar collapses to icon-only on tablet, hidden on mobile
- [x] **Error boundary** — friendly fallback with retry option

---

### Profile & Settings
- [x] Profile page: update name, bio, avatar (Cloudinary)
- [x] Workspace settings: rename, change logo, danger zone
- [x] Members settings: invite, manage roles, remove members, pending invitations

---

### AI Assistant (4 features — Final)
- [x] **Improve Writing** — grammar, clarity, flow (in document editor)
- [x] **Summarize Text** — selected text → bullet summary (in document editor)
- [x] **Continue Writing** — extends in same tone (in document editor)
- [x] **Generate Task Description** — task title → 2–3 sentence description (in task create/edit dialog)

---

### Landing Page
- [x] Hero section
- [x] Features section
- [x] How it Works section
- [x] Pricing section (one plan: free for demo)
- [x] FAQ section
- [x] CTA (Call to Action) section
- [x] Footer

---

## 2. V2 Scope (Post-Portfolio)

### Auth
- OAuth (Google, GitHub) via NextAuth.js
- 2FA / TOTP
- Refresh token rotation + DB collection
- Email system (Resend) for invitations + password reset

### Documents
- Nested document hierarchy (parent → child pages)
- Document version history
- Inline comments
- Strikethrough, Divider, Table, Code Block (full), Callout, Toggle
- Export to Markdown / PDF

### Tasks
- Task comments + threaded replies
- @mention in comments
- Sub-tasks
- Task dependencies
- Time tracking
- Recurring tasks
- Custom task statuses per project
- Timeline / Gantt view

### Projects
- Project templates

### Infrastructure
- Redis (rate limit store + caching)
- Sentry error monitoring
- CI/CD (GitHub Actions)
- Docker Compose for local dev
- Unit tests (Vitest)
- E2E tests (Playwright)

### V3+
- Real-time collaboration (Yjs + WebSocket)
- Slack-style channels + DMs
- GitHub integration
- Zapier webhooks
- Native mobile (Expo)
- Billing (Stripe)
- Public API + API Keys
- Viewer role
- AI semantic search
- Infinite scroll (replace simple pagination)

---

## 3. User Roles & Permissions

| Permission | Owner | Admin | Member |
|---|:---:|:---:|:---:|
| **WORKSPACE** | | | |
| Edit workspace settings | ✅ | ✅ | ❌ |
| Delete workspace | ✅ | ❌ | ❌ |
| **MEMBERS** | | | |
| Invite members | ✅ | ✅ | ❌ |
| Remove members | ✅ | ✅ | ❌ |
| Change member roles | ✅ | ✅ | ❌ |
| **PROJECTS** | | | |
| Create / Edit project | ✅ | ✅ | ✅ |
| Archive / Delete project | ✅ | ✅ | ❌ |
| Star project | ✅ | ✅ | ✅ |
| **TASKS** | | | |
| Create / Edit / Delete task | ✅ | ✅ | ✅ |
| Assign task | ✅ | ✅ | ✅ |
| **DOCUMENTS** | | | |
| Create / Edit / Delete doc | ✅ | ✅ | ✅ |
| **FILES** | | | |
| Upload / Delete file | ✅ | ✅ | ✅ |
| **AI** | | | |
| Use AI features | ✅ | ✅ | ✅ |

---

## 4. Estimated Development Order

Build in strict dependency order. Never start a feature whose dependencies aren't complete.

```
Phase 1 — Foundation (Days 1–2)
──────────────────────────────────────────────────────────
 1.  Project setup:
     Frontend: Next.js 15 + TypeScript + Tailwind + shadcn/ui + TanStack Query + Zustand
     Backend:  Express + TypeScript + Mongoose + Zod
 2.  Auth APIs: register, login, logout, forgot-password, reset-password
 3.  Auth UI:   /login, /register, /forgot-password, /reset-password (styled)
 4.  JWT middleware (authenticate) + Next.js middleware.ts (route protection)
 5.  Axios instance + 401 interceptor (auto-redirect to /login)
 6.  Zustand auth store

Phase 2 — Workspace & Members (Day 3)
──────────────────────────────────────────────────────────
 7.  Workspace CRUD APIs + RBAC middleware
 8.  Workspace UI: creation wizard, switcher in sidebar
 9.  Invitation APIs (create token, accept, list, revoke)
10.  Member management UI (table, invite dialog, role change, remove)

Phase 3 — Projects (Day 4)
──────────────────────────────────────────────────────────
11.  Project CRUD APIs (with archive as soft delete, delete as hard)
12.  Project sidebar list (with emoji, color, star indicator)
13.  Star / archive / delete UI
14.  Create project dialog + project settings form

Phase 4 — Tasks (Days 5–6)
──────────────────────────────────────────────────────────
15.  Task CRUD APIs (all fields including label)
16.  Task reorder API (Kanban position)
17.  Kanban board (drag-and-drop via @dnd-kit, optimistic updates)
18.  Task list view (table, sortable)
19.  Task detail slide-in panel
20.  Task create/edit dialog (all fields, label select, AI generate description)
21.  Simple pagination on task list

Phase 5 — Documents (Day 7)
──────────────────────────────────────────────────────────
22.  Document CRUD APIs (content auto-save as separate PATCH /content)
23.  Document list page (flat, paginated)
24.  TipTap editor setup (8 extensions + toolbar)
25.  AI toolbar button → AI action sheet → call /api/ai/*

Phase 6 — Files + Activity (Day 8)
──────────────────────────────────────────────────────────
26.  File upload API (Multer → Cloudinary) + file delete
27.  File gallery UI + upload zone (drag-and-drop)
28.  Activity service (createActivity helper, called in all mutation services)
29.  Activity feed API (workspace + project, capped at 50)

Phase 7 — Dashboard + Notifications (Day 9)
──────────────────────────────────────────────────────────
30.  Dashboard stats API (aggregation queries)
31.  Dashboard UI: 6 widgets + quick actions
32.  Notification creation (in task assignment + invite accept flows)
33.  Notification APIs (list, read, read-all, delete)
34.  Notification bell + dropdown panel UI

Phase 8 — Search + AI + Command Palette (Day 10)
──────────────────────────────────────────────────────────
35.  Search API (MongoDB $text on projects/tasks/documents, grouped results)
36.  Command Palette UI (Ctrl+K, grouped sections, keyboard nav)
37.  Wire search into command palette
38.  AI proxy APIs (4 endpoints, rate limited)
39.  AI toolbar in TipTap editor
40.  AI generate description in task dialog

Phase 9 — Polish Sprint (Day 11)
──────────────────────────────────────────────────────────
41.  Dark mode (next-themes)
42.  All empty states (6 views)
43.  All skeleton loaders (replace any spinners)
44.  Toast wired to every mutation
45.  Breadcrumbs on project sub-pages
46.  Error pages: 404, 500, 401, 403
47.  Keyboard shortcuts modal (?  key)
48.  Confirm dialogs on all destructive actions
49.  Responsive: mobile sidebar (sheet/drawer), tablet collapse

Phase 10 — Deploy + README (Day 12)
──────────────────────────────────────────────────────────
50.  Backend deploy to Render
51.  Frontend deploy to Vercel
52.  Environment variables set in both dashboards
53.  Production smoke test (auth, task, file upload, AI)
54.  Screenshots captured for README
55.  README written (see Section 21)
56.  Landing page built (Hero → Footer)
```

---

## 5. Estimated Timeline — 12 Days

| Day | Deliverable |
|---|---|
| **Day 1** | Project setup (both repos), auth APIs, JWT middleware |
| **Day 2** | Auth UI (login/register/forgot/reset), Zustand store, Axios interceptor, route guard |
| **Day 3** | Workspace CRUD, member management, invitation system, RBAC middleware |
| **Day 4** | Project CRUD, sidebar, star, archive, project settings |
| **Day 5** | Task CRUD APIs, task detail panel, create/edit dialog (with labels) |
| **Day 6** | Kanban board (drag-and-drop), list view, pagination, task filters |
| **Day 7** | TipTap editor (8 extensions), document CRUD, auto-save |
| **Day 8** | File upload + gallery, activity service wired to all mutations |
| **Day 9** | Dashboard (6 widgets), notifications (bell + panel) |
| **Day 10** | Search API, Command Palette, AI proxy (4 endpoints), AI in editor + task |
| **Day 11** | Polish: dark mode, empty states, skeletons, toasts, error pages, responsive |
| **Day 12** | Deploy (Render + Vercel), production smoke test, README, Landing Page |

---

## 6. Folder Structure — Frontend

```
nexus-client/
├── public/
│   ├── favicon.ico
│   └── logo.svg
│
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   ├── forgot-password/page.tsx
│   │   │   └── reset-password/page.tsx
│   │   │
│   │   ├── (main)/
│   │   │   ├── layout.tsx                    # App shell: sidebar + topbar
│   │   │   ├── onboarding/page.tsx
│   │   │   │
│   │   │   ├── workspace/
│   │   │   │   └── [workspaceSlug]/
│   │   │   │       ├── layout.tsx            # Workspace context provider
│   │   │   │       ├── page.tsx              # Dashboard
│   │   │   │       ├── settings/
│   │   │   │       │   ├── page.tsx          # General settings
│   │   │   │       │   └── members/page.tsx
│   │   │   │       └── projects/
│   │   │   │           └── [projectId]/
│   │   │   │               ├── layout.tsx    # Project tabs layout
│   │   │   │               ├── tasks/page.tsx
│   │   │   │               ├── documents/
│   │   │   │               │   ├── page.tsx
│   │   │   │               │   └── [docId]/page.tsx
│   │   │   │               └── files/page.tsx
│   │   │   │
│   │   │   └── profile/page.tsx
│   │   │
│   │   ├── invite/[token]/page.tsx           # Invitation acceptance
│   │   ├── layout.tsx                        # Root layout (ThemeProvider)
│   │   ├── page.tsx                          # Landing page
│   │   ├── not-found.tsx                     # 404
│   │   ├── error.tsx                         # 500 / Runtime error
│   │   └── unauthorized/page.tsx             # 401 / 403
│   │
│   ├── components/
│   │   ├── ui/                               # shadcn/ui auto-generated
│   │   │
│   │   ├── layout/
│   │   │   ├── sidebar.tsx
│   │   │   ├── topbar.tsx
│   │   │   ├── workspace-switcher.tsx
│   │   │   └── user-avatar-dropdown.tsx
│   │   │
│   │   ├── command/
│   │   │   ├── command-palette.tsx           # Ctrl+K modal
│   │   │   └── search-results.tsx
│   │   │
│   │   ├── workspace/
│   │   │   ├── create-workspace-dialog.tsx
│   │   │   └── workspace-settings-form.tsx
│   │   │
│   │   ├── project/
│   │   │   ├── project-card.tsx
│   │   │   ├── create-project-dialog.tsx
│   │   │   └── project-settings-form.tsx
│   │   │
│   │   ├── task/
│   │   │   ├── kanban-board.tsx
│   │   │   ├── kanban-column.tsx
│   │   │   ├── task-card.tsx
│   │   │   ├── task-list.tsx
│   │   │   ├── task-detail-panel.tsx
│   │   │   ├── create-task-dialog.tsx
│   │   │   ├── task-filters.tsx
│   │   │   └── label-badge.tsx
│   │   │
│   │   ├── document/
│   │   │   ├── document-list.tsx
│   │   │   ├── tiptap-editor.tsx
│   │   │   ├── editor-toolbar.tsx
│   │   │   └── ai-toolbar-button.tsx
│   │   │
│   │   ├── file/
│   │   │   ├── file-gallery.tsx
│   │   │   ├── file-card.tsx
│   │   │   └── upload-zone.tsx
│   │   │
│   │   ├── member/
│   │   │   ├── members-table.tsx
│   │   │   ├── invite-member-dialog.tsx
│   │   │   └── role-badge.tsx
│   │   │
│   │   ├── notification/
│   │   │   ├── notification-bell.tsx
│   │   │   └── notification-item.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── stats-cards.tsx
│   │   │   ├── my-tasks-widget.tsx
│   │   │   ├── recent-projects.tsx
│   │   │   ├── activity-widget.tsx
│   │   │   ├── upcoming-deadlines-widget.tsx
│   │   │   └── overdue-tasks-widget.tsx
│   │   │
│   │   ├── landing/
│   │   │   ├── hero-section.tsx
│   │   │   ├── features-section.tsx
│   │   │   ├── how-it-works-section.tsx
│   │   │   ├── pricing-section.tsx
│   │   │   ├── faq-section.tsx
│   │   │   ├── cta-section.tsx
│   │   │   └── footer.tsx
│   │   │
│   │   └── shared/
│   │       ├── empty-state.tsx
│   │       ├── page-skeleton.tsx
│   │       ├── confirm-dialog.tsx
│   │       ├── breadcrumbs.tsx
│   │       ├── user-avatar.tsx
│   │       ├── pagination.tsx
│   │       └── keyboard-shortcuts-modal.tsx
│   │
│   ├── hooks/
│   │   ├── use-auth.ts
│   │   ├── use-workspace.ts
│   │   ├── use-projects.ts
│   │   ├── use-tasks.ts
│   │   ├── use-documents.ts
│   │   ├── use-files.ts
│   │   ├── use-members.ts
│   │   ├── use-notifications.ts
│   │   ├── use-search.ts
│   │   ├── use-command-palette.ts
│   │   └── use-debounce.ts
│   │
│   ├── lib/
│   │   ├── api.ts                            # Axios instance + 401 interceptor
│   │   ├── utils.ts                          # cn(), formatDate(), truncate()
│   │   ├── constants.ts
│   │   └── validators.ts                     # Zod schemas (reused on frontend)
│   │
│   ├── providers/
│   │   ├── auth-provider.tsx
│   │   ├── workspace-provider.tsx
│   │   ├── query-provider.tsx
│   │   └── theme-provider.tsx
│   │
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── workspace.service.ts
│   │   ├── project.service.ts
│   │   ├── task.service.ts
│   │   ├── document.service.ts
│   │   ├── file.service.ts
│   │   ├── member.service.ts
│   │   ├── notification.service.ts
│   │   ├── search.service.ts
│   │   └── ai.service.ts
│   │
│   ├── store/
│   │   ├── auth.store.ts
│   │   ├── workspace.store.ts
│   │   └── ui.store.ts
│   │
│   └── types/
│       ├── auth.types.ts
│       ├── workspace.types.ts
│       ├── project.types.ts
│       ├── task.types.ts
│       ├── document.types.ts
│       ├── file.types.ts
│       ├── member.types.ts
│       ├── notification.types.ts
│       └── api.types.ts
│
├── middleware.ts                              # Next.js edge middleware (auth guard)
├── .env.local
├── .env.example
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── components.json
└── package.json
```

---

## 7. Folder Structure — Backend

```
nexus-server/
├── src/
│   ├── config/
│   │   ├── db.config.ts
│   │   ├── cloudinary.config.ts
│   │   ├── cors.config.ts
│   │   └── ai.config.ts
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.routes.ts
│   │   │   └── auth.validation.ts
│   │   │
│   │   ├── user/
│   │   │   ├── user.controller.ts
│   │   │   ├── user.service.ts
│   │   │   ├── user.routes.ts
│   │   │   └── user.validation.ts
│   │   │
│   │   ├── workspace/
│   │   │   ├── workspace.controller.ts
│   │   │   ├── workspace.service.ts
│   │   │   ├── workspace.routes.ts
│   │   │   └── workspace.validation.ts
│   │   │
│   │   ├── member/
│   │   │   ├── member.controller.ts
│   │   │   ├── member.service.ts
│   │   │   └── member.routes.ts
│   │   │
│   │   ├── invitation/
│   │   │   ├── invitation.controller.ts
│   │   │   ├── invitation.service.ts
│   │   │   └── invitation.routes.ts
│   │   │
│   │   ├── project/
│   │   │   ├── project.controller.ts
│   │   │   ├── project.service.ts
│   │   │   ├── project.routes.ts
│   │   │   └── project.validation.ts
│   │   │
│   │   ├── task/
│   │   │   ├── task.controller.ts
│   │   │   ├── task.service.ts
│   │   │   ├── task.routes.ts
│   │   │   └── task.validation.ts
│   │   │
│   │   ├── document/
│   │   │   ├── document.controller.ts
│   │   │   ├── document.service.ts
│   │   │   ├── document.routes.ts
│   │   │   └── document.validation.ts
│   │   │
│   │   ├── file/
│   │   │   ├── file.controller.ts
│   │   │   ├── file.service.ts
│   │   │   └── file.routes.ts
│   │   │
│   │   ├── activity/
│   │   │   ├── activity.service.ts           # No controller — internal only
│   │   │   └── activity.routes.ts            # GET only (read feed)
│   │   │
│   │   ├── notification/
│   │   │   ├── notification.controller.ts
│   │   │   ├── notification.service.ts
│   │   │   └── notification.routes.ts
│   │   │
│   │   ├── search/
│   │   │   ├── search.controller.ts
│   │   │   └── search.routes.ts
│   │   │
│   │   └── ai/
│   │       ├── ai.controller.ts
│   │       ├── ai.service.ts
│   │       └── ai.routes.ts
│   │
│   ├── models/
│   │   ├── user.model.ts
│   │   ├── workspace.model.ts
│   │   ├── workspaceMember.model.ts
│   │   ├── invitation.model.ts
│   │   ├── project.model.ts
│   │   ├── task.model.ts
│   │   ├── document.model.ts
│   │   ├── file.model.ts
│   │   ├── activity.model.ts
│   │   └── notification.model.ts
│   │
│   ├── middlewares/
│   │   ├── authenticate.middleware.ts
│   │   ├── authorize.middleware.ts
│   │   ├── workspaceContext.middleware.ts
│   │   ├── validate.middleware.ts
│   │   ├── upload.middleware.ts
│   │   └── error.middleware.ts
│   │
│   ├── utils/
│   │   ├── ApiResponse.ts
│   │   ├── ApiError.ts
│   │   ├── asyncHandler.ts
│   │   ├── token.util.ts
│   │   ├── hash.util.ts
│   │   ├── slug.util.ts
│   │   └── activity.util.ts
│   │
│   ├── constants/
│   │   ├── roles.ts
│   │   ├── taskStatus.ts
│   │   ├── taskPriority.ts
│   │   ├── taskLabel.ts
│   │   └── activityTypes.ts
│   │
│   ├── types/
│   │   ├── express.d.ts
│   │   └── index.ts
│   │
│   └── app.ts
│
├── index.ts
├── .env
├── .env.example
├── tsconfig.json
└── package.json
```

---

## 8. Database Collections

### `users`
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `name` | String | required |
| `email` | String | unique, indexed |
| `passwordHash` | String | bcrypt, `select: false` |
| `avatarUrl` | String | Cloudinary URL |
| `bio` | String | optional |
| `createdAt` | Date | |
| `updatedAt` | Date | |

### `workspaces`
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `name` | String | |
| `slug` | String | unique |
| `description` | String | |
| `logoUrl` | String | Cloudinary |
| `owner` | ObjectId | ref: users |
| `createdBy` | ObjectId | ref: users — same as owner on create |
| `updatedBy` | ObjectId | ref: users — last user to edit settings |
| `createdAt` | Date | |
| `updatedAt` | Date | |

### `workspace_members`
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `workspaceId` | ObjectId | ref: workspaces |
| `userId` | ObjectId | ref: users |
| `role` | Enum | OWNER \| ADMIN \| MEMBER |
| `joinedAt` | Date | |

Compound unique index: `(workspaceId, userId)`

### `invitations`
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `workspaceId` | ObjectId | ref: workspaces |
| `invitedBy` | ObjectId | ref: users |
| `email` | String | |
| `role` | Enum | ADMIN \| MEMBER |
| `token` | String | SHA-256 hash, `select: false` |
| `status` | Enum | PENDING \| ACCEPTED \| EXPIRED |
| `expiresAt` | Date | 7 days, MongoDB TTL index |
| `createdAt` | Date | |

### `projects`
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `workspaceId` | ObjectId | ref: workspaces |
| `name` | String | |
| `description` | String | |
| `emoji` | String | e.g. "🚀" |
| `color` | String | hex |
| `createdBy` | ObjectId | ref: users |
| `updatedBy` | ObjectId | ref: users — last editor |
| `isArchived` | Boolean | default: false — **only soft delete in the app** |
| `createdAt` | Date | |
| `updatedAt` | Date | |

### `tasks`
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `workspaceId` | ObjectId | for cross-project dashboard queries |
| `projectId` | ObjectId | ref: projects |
| `title` | String | required |
| `description` | String | optional |
| `status` | Enum | TODO \| IN_PROGRESS \| IN_REVIEW \| DONE \| CANCELLED |
| `priority` | Enum | LOW \| MEDIUM \| HIGH \| URGENT |
| `label` | Enum | FRONTEND \| BACKEND \| BUG \| FEATURE \| RESEARCH \| URGENT \| null |
| `assigneeId` | ObjectId | ref: users, nullable |
| `createdBy` | ObjectId | ref: users |
| `updatedBy` | ObjectId | ref: users — last editor |
| `dueDate` | Date | nullable |
| `position` | Number | Kanban sort order |
| `createdAt` | Date | |
| `updatedAt` | Date | |

### `documents`
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `workspaceId` | ObjectId | |
| `projectId` | ObjectId | ref: projects |
| `title` | String | |
| `content` | Object | TipTap JSON |
| `emoji` | String | optional |
| `createdBy` | ObjectId | ref: users |
| `updatedBy` | ObjectId | ref: users — last editor (alias: `lastEditedBy`) |
| `createdAt` | Date | |
| `updatedAt` | Date | |

### `files`
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `workspaceId` | ObjectId | |
| `projectId` | ObjectId | ref: projects |
| `uploadedBy` | ObjectId | ref: users — serves as `createdBy` for files |
| `name` | String | original filename |
| `url` | String | Cloudinary secure URL |
| `publicId` | String | for deletion |
| `mimeType` | String | |
| `size` | Number | bytes |
| `createdAt` | Date | |

### `activities`
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `workspaceId` | ObjectId | |
| `projectId` | ObjectId | nullable |
| `actorId` | ObjectId | ref: users |
| `type` | Enum | task_created, task_updated, doc_created, etc. |
| `entityId` | ObjectId | affected entity ID |
| `entityType` | Enum | Task \| Document \| File \| Member \| Project |
| `metadata` | Object | `{ from: 'TODO', to: 'DONE' }` |
| `createdAt` | Date | |

### `notifications`
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `recipientId` | ObjectId | ref: users |
| `workspaceId` | ObjectId | |
| `type` | Enum | TASK_ASSIGNED \| INVITATION_ACCEPTED |
| `isRead` | Boolean | default: false |
| `message` | String | pre-rendered text |
| `entityId` | ObjectId | for navigation |
| `entityType` | Enum | Task \| Project |
| `createdAt` | Date | |

---

## 9. API Modules

### Auth — `/api/auth`
```
POST   /register
POST   /login
POST   /logout
POST   /forgot-password
POST   /reset-password
```

### User — `/api/user`
```
GET    /me
PATCH  /me
PATCH  /me/avatar
```

### Workspace — `/api/workspaces`
```
POST   /
GET    /
GET    /:workspaceId
PATCH  /:workspaceId
DELETE /:workspaceId
PATCH  /:workspaceId/logo
```

### Members — `/api/workspaces/:workspaceId/members`
```
GET    /
PATCH  /:memberId/role
DELETE /:memberId
```

### Invitations — `/api/workspaces/:workspaceId/invitations`
```
POST   /
GET    /
DELETE /:invitationId
POST   /accept                    # Public: { token }
GET    /verify/:token             # Public: validate token
```

### Projects — `/api/workspaces/:workspaceId/projects`
```
POST   /
GET    /                          # ?page=1&limit=10&archived=false
GET    /:projectId
PATCH  /:projectId
DELETE /:projectId
PATCH  /:projectId/archive        # Toggle isArchived
PATCH  /:projectId/star           # Toggle favorite (stored on workspaceMember)
```

### Tasks — `/api/workspaces/:workspaceId/projects/:projectId/tasks`
```
POST   /
GET    /                          # ?page=1&limit=10&status=&priority=&label=&assignee=
GET    /:taskId
PATCH  /:taskId
DELETE /:taskId
PATCH  /:taskId/status
PATCH  /:taskId/assignee
PATCH  /reorder                   # { tasks: [{ id, position }] }
```

### Documents — `/api/workspaces/:workspaceId/projects/:projectId/documents`
```
POST   /
GET    /                          # ?page=1&limit=10
GET    /:docId
PATCH  /:docId                    # title, emoji
PATCH  /:docId/content            # TipTap JSON auto-save
DELETE /:docId
```

### Files — `/api/workspaces/:workspaceId/projects/:projectId/files`
```
POST   /upload
GET    /
DELETE /:fileId
```

### Activity — `/api/workspaces/:workspaceId/activity`
```
GET    /                          # Last 50, no pagination param
GET    /projects/:projectId       # Last 50, no pagination param
```

### Notifications — `/api/notifications`
```
GET    /
PATCH  /:notificationId/read
PATCH  /read-all
DELETE /:notificationId
```

### Search — `/api/search`
```
GET    /?q=:query&workspaceId=:id  # Returns { projects[], tasks[], documents[] }
```

### AI — `/api/ai`
```
POST   /improve                   # { content: string }
POST   /summarize                 # { content: string }
POST   /continue                  # { content: string }
POST   /generate-task-description # { title: string }
```

### Health — `/api/health`
```
GET    /                          # Public — no auth required
```

---

## 10. Authentication Flow

### Single JWT — No Rotation

```
REGISTER / LOGIN
─────────────────────────────────────────────
  POST /auth/register or /auth/login
  → Validate with Zod
  → Compare password (bcrypt)
  → Sign JWT { userId, email, name } — expires 7d
  → Set as HttpOnly cookie: jwt=<token>; HttpOnly; Secure; SameSite=Strict
  → Return { success: true, message: "Login successful", data: { user } }

AUTHENTICATED REQUESTS
─────────────────────────────────────────────
  → authenticate.middleware reads cookie (or Authorization: Bearer <token>)
  → jwt.verify() → attaches req.user = { userId, email }
  → Route proceeds

LOGOUT
─────────────────────────────────────────────
  POST /auth/logout
  → Server clears cookie (Max-Age=0)
  → Client clears Zustand auth store
  → Redirect to /login

401 HANDLING (Axios Interceptor)
─────────────────────────────────────────────
  → Receives 401 response
  → Clears Zustand auth store
  → Redirects to /login
  → No refresh token call — just re-login

FORGOT PASSWORD
─────────────────────────────────────────────
  POST /auth/forgot-password { email }
  → Generate crypto.randomBytes(32) → hex token
  → Store SHA-256(token) + expiresAt on user doc (1hr)
  → Return reset link in response body (demo: user copies link)
  → POST /auth/reset-password { token, newPassword }
  → Hash incoming token, find user, check expiry
  → bcrypt new password, clear reset fields

NEXT.JS ROUTE GUARD (middleware.ts / proxy.ts)
─────────────────────────────────────────────
  → Reads jwt cookie
  → No cookie → redirect to /login
  → Has cookie → decode (no DB call) → allow
  → Auth pages (/login, /register) → redirect to /workspace if has cookie
```

---

## 11. State Management

| Concern | Tool |
|---|---|
| API data (server state) | TanStack Query |
| Auth session | Zustand `auth.store` |
| Workspace context | Zustand `workspace.store` |
| UI state | Zustand `ui.store` |

### Zustand Stores

**`auth.store`** — `user`, `isAuthenticated`  
**`workspace.store`** — `currentWorkspace`, `currentProject`, `myRole`  
**`ui.store`** — `sidebarOpen`, `commandPaletteOpen`, `activeModal: { type, payload }`

---

## 12. Validation Strategy

- **Zod everywhere — same schema reused on frontend and backend where possible.**
- **Frontend** forms use `react-hook-form` + `zodResolver`.
- **Backend** uses `validate.middleware` to safely parse schema.

---

## 13. API Response Standard

### Success Response
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "...",
    "title": "Fix login bug",
    "status": "TODO"
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "title", "message": "Title is required" }
  ]
}
```

---

## 14. File Upload Strategy

- Front-end limits check (10MB maximum, whitelisted mime categories).
- POST payload is standard `multipart/form-data`.
- Express parses stream through Multer memoryStorage into Cloudinary.

---

## 15. AI Integration Strategy

### Provider Abstraction — `AIService`

Allows switching between Google Gemini, Anthropic Claude, or OpenAI dynamically using `AI_PROVIDER` environment variable.

---

## 16. Pagination Strategy

- Page-based pagination (`?page=1&limit=10`) applies to Projects, Tasks, and Documents.
- Unified pagination meta fields.
- Does not apply to Activity feeds (hard cap 50) and Notifications.

---

## 17. Delete Strategy (Hard vs Soft)

- **Soft delete** only on `Project` (`isArchived: true`).
- **Hard delete** everywhere else.

---

## 18. Security

- Password hashing via bcrypt.
- HttpOnly JWT Cookies.
- CORS restricting requests to specific origin hostnames.
- Express-rate-limit protection.

---

## 19. Deployment

- Frontend: Vercel (Edge network fallback).
- Backend: Render Web Service.
- Database: MongoDB Atlas (M0 instance).
- Files: Cloudinary.

---

## 20. Landing Page Structure

- Hero
- Features
- How it Works
- Pricing
- FAQ
- CTA
- Footer

---

## 21. README Structure

Full onboarding steps, Screenshots placeholder grid, Tech stack definitions, architecture flow diagram, API references table, Local running config instructions, and Future V2 specifications.

---

## 22. What Was Trimmed

- Nested document structures.
- Real-time collaboration.
- Refresh token database families.
- Email servers (SMTP).
- Viewer role check pipelines.
- Redis caching.
