# Lost & Found Portal

A university-focused lost and found portal. The React frontend connects to the existing Express, MongoDB, and JWT backend without changing its authorization or business rules.

## Project layout

```text
Lost-and-Found-Portal/
├── backend/                  # Node.js / Express API
│   ├── server.js
│   ├── config/
│   ├── controllers/
│   ├── jobs/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── validators/
│   ├── package.json
│   └── .env.example
├── frontend/                 # React + Vite client
│   ├── src/
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

The existing Git repository, commit history, `main` branch, and `origin` remote are preserved at the project root.

## Requirements

- Node.js and npm
- MongoDB Atlas connection configured for the backend

## Run the backend

From the project root:

```powershell
cd backend
npm install
```

Create a local environment file from the safe example only if one does not already exist, then set `PORT`, `MONGO_URI`, and `JWT_SECRET`. Set `STAFF_REGISTRATION_CODE` to a strong private invitation code to enable staff registration; leave it unset to disable staff registration:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Keep real credentials out of version control. Start the server from `backend/`:

```powershell
node server.js
```

The API defaults to `http://localhost:5000`; its routes are mounted under `/api`. Never expose `STAFF_REGISTRATION_CODE` in frontend configuration or share it publicly.

## Run the frontend

In another terminal, from the project root:

```powershell
cd frontend
npm install
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Set `VITE_API_BASE_URL` in `.env.local` if the API is hosted elsewhere. The default is `http://localhost:5000/api`. Then run:

```powershell
npm run dev
```

Vite prints the local frontend URL. See [frontend/README.md](frontend/README.md) for frontend-specific setup and scripts.

## Available frontend scripts

Run these from `frontend/`:

```powershell
npm run dev
npm run lint
npm run build
npm run preview
```

## API-backed behavior

- Student registration always creates student accounts. Staff registration requires the backend-only `STAFF_REGISTRATION_CODE` and is rate limited; the server assigns the staff role after validating the code.
- Login checks the selected account type against the role stored in MongoDB. Students and staff are redirected to their respective dashboards.
- The frontend stores the JWT for persistent sign-in and checks it with `GET /api/auth/me`.
- Item search, category, and type filters operate on the authenticated active-items response because the API does not expose server-side filters.
- Student report lists are filtered from that same active-items response using the returned reporter identity. Archived and deleted student reports are not included in that response.
- Item images and profile editing are not offered because the backend has no corresponding API.
- Only staff can verify claims. The backend remains authoritative for found-item claim eligibility, duplicate prevention, approvals, and 30-day archiving.
- The staff archive page uses the staff-only archived-items endpoint. The backend has no archived-item detail endpoint.

## Security notes

- Never put MongoDB credentials, JWT secrets, or backend `.env` values in the frontend.
- Keep all real `.env` and `.env.local` files untracked.
- Frontend role-aware navigation is for usability only; all protected actions are authorized by the backend.

Run the focused backend authentication tests from `backend/` with `npm test`.
