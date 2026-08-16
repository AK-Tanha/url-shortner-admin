# URL Shortener — Admin Dashboard

A fully-featured, role-restricted **admin panel** for the URL Shortener platform, built with **React 19, TypeScript, and TanStack**. SuperAdmins get live platform analytics, complete user and URL management with searchable/sortable/paginated tables, and a seamless cross-app SSO login from the main web app.

Part of a three-repo full-stack product:

| Repo | Purpose |
|---|---|
| **url-shortner-admin** | This app — SuperAdmin analytics & management |
| [URL-Shortener-Backend](https://github.com/AK-Tanha/URL-Shortener-Backend) | Express + TypeScript REST API with RBAC |
| [UrlShortner](https://github.com/AK-Tanha/UrlShortner) | Public user-facing web app |

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | UI library |
| TypeScript (strict) | Type safety across the app |
| Vite | Build tool & dev server |
| React Router v7 | Routing & protected routes |
| TanStack Query v5 | Server-state & caching |
| TanStack Table v8 | Searchable, sortable, paginated tables |
| React Hook Form + Zod | Type-safe form validation |
| Recharts | Dashboard data visualization |
| shadcn/ui (Base UI) + Tailwind v4 | Component system & styling |
| next-themes | Dark / light mode |
| Sonner | Toast notifications |

---

## Key Features

### Analytics Dashboard
- Live stat cards for **total users, active users, total URLs, and total clicks**
- **Recent URLs** feed with owner info and link-out to shortened URLs
- Skeleton loading states and graceful empty states

### User Management
- Searchable, sortable, paginated users table (TanStack Table)
- **Promote/demote** users between `USER` and `SUPERADMIN`
- **Activate / deactivate** accounts
- **Delete users** with a confirmation dialog (cascades to their URLs server-side)
- Optimistic mutation handling via TanStack Query cache invalidation

### URL Management
- Platform-wide URL table with short code, original URL, owner, click count, and status
- Search, sort, and pagination across all links
- **Delete any link** with confirmation

### Secure Login & SSO
- SuperAdmin-only login (client enforces `SUPERADMIN` role before granting access)
- **Cross-app SSO session bridge** — when opened from the main web app, the session is transferred via `postMessage` with strict origin checks, so admins skip the login form entirely
- Session persisted in `localStorage` and restored on reload

---

## Architecture

```
src/
├── components/
│   ├── layout/          # AppSidebar, AppHeader, AppLayout shell
│   ├── ui/              # shadcn/ui primitives (table, dialog, badge, …)
│   └── ProtectedRoute.tsx
├── context/
│   └── AuthContext.tsx  # Auth state, persistence, SSO bridge
├── hooks/
│   ├── use-dashboard.ts # TanStack Query hooks for stats/recent URLs
│   └── use-mobile.ts
├── lib/
│   ├── api/             # Typed API modules (users, charts, profile)
│   ├── api-client.ts    # Typed fetch wrapper
│   ├── query-client.ts  # TanStack Query client config
│   └── short-url.ts     # Builds full short URLs
└── pages/
    ├── Dashboard.tsx    # Stats + recent URLs
    ├── Users.tsx        # User management table
    ├── Urls.tsx         # URL management table
    ├── Profile.tsx      # Admin profile
    └── Login.tsx        # Zod + React Hook Form login
```

**Engineering highlights:**
- **Headless-table pattern** — TanStack Table powers sorting, filtering, and pagination without UI lock-in
- **Server-state discipline** — every mutation invalidates the right query keys; loading/error/empty states are first-class
- **Strict typing** — every API response is modeled as a TypeScript type (`User`, `AdminUrl`, `DashboardStats`)
- **RBAC enforced client-side** — non-admins are rejected at login and by protected routes
- **SSO by design** — origin-validated cross-app session handoff instead of duplicated credentials

---

## Getting Started

**Prerequisites:** Node.js 18+, the backend API running locally

```bash
# 1. Clone
git clone git@github.com:AK-Tanha/url-shortner-admin.git
cd url-shortner-admin

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Set VITE_SHORT_URL and VITE_FRONTEND_URL as needed

# 4. Run the dev server
npm run dev   # → http://localhost:5174
```

### Scripts
| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (hot reload) |
| `npm run build` | Type-check + production build |
| `npm run lint` | ESLint |
| `npm run preview` | Preview production build |

> In development, Vite proxies `/api` to the backend at `http://localhost:5002`. Log in with a `SUPERADMIN` account.

---

## Deployment

Deployable to **Vercel** as a static site. Set `VITE_API_URL` to the backend API URL, `VITE_SHORT_URL` to the short-link domain, and `VITE_FRONTEND_URL` to the main web app for SSO.

---

## License

MIT