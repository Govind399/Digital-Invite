# Anaida & Antony Wedding Invitation

This directory contains the active React + TypeScript + Vite invitation website.

## Development

```powershell
npm.cmd ci
npm.cmd run dev
```

Vite prints the local URL when the server starts.

## Checks and production build

```powershell
npm.cmd run lint
npm.cmd run build
```

The production output is generated in `dist/` and can be deployed as a static site. The approved wordmark and botanical artwork are local assets in `public/`. A Great Vibes font file is also retained there; Cormorant Garamond and Manrope are loaded from Google Fonts.

The countdown is local to the frontend. Directions open Google Maps, date actions use Google Calendar, and Allen's contact is a `tel:` link. No API credentials or backend service are needed by this app.
