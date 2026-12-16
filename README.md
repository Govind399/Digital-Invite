# Anaida & Antony Digital Wedding Invitation

The active invitation website is the React, TypeScript and Vite app in `frontend_new/`.

## Run locally (PowerShell)

```powershell
cd frontend_new
npm.cmd ci
npm.cmd run dev
```

The development server prints its local URL (typically `http://localhost:5173/`).

## Validate and build

```powershell
cd frontend_new
npm.cmd run lint
npm.cmd run build
```

Vite writes the production site to `frontend_new/dist/`. Deploy the contents of that folder to a static hosting provider that supports SPA fallback routing.

## Workspace map

- `frontend_new/` — active invitation app, its package manifest, lockfile, public assets and Vite/TypeScript configuration.
- `References/` — original invitation and approved lettering/reference images. These files are kept as source material.
- `frontend/` — older alternate frontend source retained for review; it is not the app served on port 5173.
- `backend/` — separate wishes API scaffold retained for review; the active invitation does not call it.
- `public/` — older root-level asset collection retained pending review; the active app serves its own files from `frontend_new/public/`.

The active site uses the approved extracted couple wordmark in its hero and footer. Its countdown, map and calendar links, and contact telephone link run from the frontend without external credentials.
