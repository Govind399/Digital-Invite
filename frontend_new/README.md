# Anaida & Antony Wedding Invitation

This directory contains the active React + TypeScript + Vite invitation website and its Cloudflare Pages Function.

## Development

```powershell
npm.cmd ci
npm.cmd run dev
```

Vite prints the local URL when the server starts. During development, Vite proxies `/api` requests to `http://127.0.0.1:8788`; the Pages Function itself is served by Wrangler.

## Guest wishes and Cloudflare Pages

The optional wishes form posts JSON to `/api/wishes`. The Pages Function forwards a form-encoded request to Google Apps Script and reports success only when Apps Script returns JSON with `success: true` and the matching `requestId`.

For Cloudflare Pages, keep the project root at `frontend_new`, build command `npm run build`, output directory `dist`, and `VITE_BASE_PATH=/`. In the Pages project settings, add the secret `WEDDING_WISHES_SCRIPT_URL` with the deployed Apps Script `/exec` URL. Never commit the actual value.

For local Pages Function testing, create an untracked `.dev.vars` file in this directory containing:

```text
WEDDING_WISHES_SCRIPT_URL=https://script.google.com/macros/s/REPLACE_WITH_DEPLOYMENT_ID/exec
```

From the repository root, run these commands in **Terminal 1** to build with root-relative asset URLs and start Wrangler:

```powershell
Set-Location .\frontend_new
$env:VITE_BASE_PATH = '/'
npm.cmd run build
npm.cmd exec --yes --package=wrangler -- wrangler pages dev dist --port 8788
```

In **Terminal 2**, start Vite:

```powershell
Set-Location .\frontend_new
npm.cmd run dev -- --host 127.0.0.1 --port 5173
```

Open `http://127.0.0.1:5173`. The wishes request goes through Vite's development-only `/api` proxy to Wrangler. The proxy preserves `/api/wishes` unchanged. `.dev.vars` is ignored by Git.

The Apps Script deployment must accept the forwarded `requestId`, `name`, empty `email`, `message` and empty `website` parameters and return JSON with the matching request ID. It must send email before returning `success: true`. This repository does not contain the Apps Script source; verify or update that deployment separately before expecting confirmed delivery.

## Checks and production build

```powershell
npm.cmd run lint
$env:VITE_BASE_PATH = '/'
npm.cmd run build
```

GitHub Pages builds can use `$env:VITE_BASE_PATH = '/Digital-Invite/'`. Production files are generated in `dist/`.

The approved wordmark and botanical artwork are local assets in `public/`; Cormorant Garamond and Manrope also load from local font files. The countdown is local to the frontend, directions open Google Maps, date actions use Google Calendar, and Allen's contact is a `tel:` link.
