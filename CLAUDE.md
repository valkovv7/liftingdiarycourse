# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start development server at http://localhost:3000
- `npm run build` — production build
- `npm run lint` — run ESLint

## Architecture

This is a **Next.js App Router** project bootstrapped with create-next-app. Currently at the initial boilerplate stage — no application logic has been added yet.

- All routes live under `src/app/` using file-based routing
- `@/*` path alias resolves to `src/*`
- Styling via Tailwind CSS 4 with PostCSS; theme variables (background/foreground) are defined in `src/app/globals.css`
- Dark mode is handled via `prefers-color-scheme` media query in globals.css
- Root layout (`src/app/layout.tsx`) loads Geist fonts and wraps all routes
