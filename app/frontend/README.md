# Frontend (ai-layers-web)

React + TypeScript + Vite frontend for Phase 1.

## Run

```bash
cd ai-layers-web
cp .env.example .env
npm install
npm run dev
```

## Environment

- `VITE_API_BASE_URL` - backend base URL (example: `http://localhost:5166`)

## Routes

- `/` - Projects page (list/create/delete)
- `/projects/:projectId` - Project detail page (project info + layer list/create/update/delete)
