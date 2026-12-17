# Lost & Found Portal — Frontend

Responsive React application for reporting and browsing campus lost and found items, following ownership claims, and providing staff claim review tools.

## Setup

```powershell
npm install
Copy-Item .env.example .env.local
```

Set `VITE_API_BASE_URL` in `.env.local` to the backend API base URL. For local development:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the backend first, then run:

```powershell
npm run dev
```

## Scripts

- `npm run dev` — start Vite development server
- `npm run lint` — run Oxlint
- `npm run build` — create the production bundle
- `npm run preview` — preview the production bundle locally

## Implemented API workflows

- Authentication: register as student, login, persistent JWT session, and session verification through `/auth/me`.
- Items: protected active feed, local search and category/type filters, detail view, report lost/found, edit and soft-delete where authorized, and staff-only archived list.
- Claims: submit eligible claims, view personal claims, edit/withdraw pending claims, and staff approve/reject.
- Staff tools: staff-only dashboard, accessible claim queue, active report management, and archived-items search.

The frontend does not add image uploads, profile editing, backend filters, or unsupported APIs. Backend permissions and business rules remain authoritative.
