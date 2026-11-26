# StudySync

StudySync is a role based learning workspace for students, teachers, and administrators. The frontend is a React 19 and Vite single page app; the API is an Express service backed by PostgreSQL.

## Screenshots

The public home page and authenticated dashboards are rendered from live app data, so screenshots depend on a running API and seeded database. To capture the current UI locally, open the frontend at `http://localhost:5173` and save screenshots into `docs/screenshots/` (for example `home.png`, `student-dashboard.png`, and `mobile.png`). Capture the dashboard after signing in with a seeded account for the relevant role.

## Requirements

- Node.js 20 or newer and npm
- PostgreSQL 14 or newer
- A Gemini API key for the server-side student assistant

## Run the project

### 1. Configure and start the backend

In a terminal, from `back_end`:

```powershell
Copy-Item .env.example .env
npm install
npm run migrate
npm run seed
npm run dev
```

Set `DATABASE_URL`, `JWT_SECRET`, and any optional backend settings in `back_end/.env` before starting the API. See [back_end/README.md](back_end/README.md) for setup details.

### 2. Configure and start the frontend

In a second terminal, from `front_end`:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

The Vite server is available at `http://localhost:5173`. During development, the frontend connects to the API on port `3000` using the same hostname as the page; set `VITE_API_URL` in `front_end/.env` only when you need a fixed API URL. Configure `GEMINI_API_KEY` in `back_end/.env`; the key stays on the server and is never sent to the browser.

### 3. Build for production

From `front_end`:

```powershell
npm run build
npm run preview
```

## Frontend behavior

- Student, teacher, and administrator route groups are role guarded. The API independently enforces authorization.
- Theme preference is stored in `localStorage`; the toggle is available in public navigation and the signed-in workspace.
- Signing out removes authentication and application data from local and session storage while preserving the appearance preference.
- Lazy routes display a loading indicator. Data views use skeletons, empty states, and request error toasts.
- A rendering error boundary, not found page, and forbidden page provide recovery paths for navigation and rendering errors.
- The student AI assistant accepts PDF, DOCX, and TXT attachments and answers questions using their readable text.


