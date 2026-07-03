# AI Prompt Server

Local/admin prompt manager built with Next.js and SQLite.

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000/prompts`.

## Rollback

- Revert the last commit if a UI or route change breaks behavior.
- Restore `data/prompt-server.db` from backup if a schema migration needs to be undone.
