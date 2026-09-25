# Email Agent Dashboard

A self-contained email-agent SaaS dashboard: an Express server with SQLite storage, session auth, and a bundled static frontend.

**Repository:** [mvvk-space/email-agent-dashboard](https://github.com/mvvk-space/email-agent-dashboard)

## What's here

- `server.js` — Express 5 app: session auth (cookie-session + bcrypt), user seeding, dashboard API
- `db.js` — better-sqlite3 database setup and schema (`email_agent.db`)
- `public/` — the frontend: `index.html` dashboard shell, `client-dash.js` (bundled app), styles
- `test_db_logic.js` — DB logic tests
- `package.json` — deps: express 5, better-sqlite3, cookie-session, bcryptjs

## Running it

```sh
npm install
npm start        # node server.js — listens on :3000
npm run dev      # node --watch server.js
```

The server seeds an admin user on first boot (see `server.js` for credentials) and serves the dashboard from `public/`.