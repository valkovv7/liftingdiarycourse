# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start development server at http://localhost:3000
- `npm run build` — production build
- `npm run lint` — run ESLint

## Documentation

**IMPORTANT:** Before generating any code, always consult the relevant documentation file in the `/docs` directory. These files are the source of truth for conventions, component APIs, and patterns used in this project. Currently available:

- `docs/ui.md` — UI component guidelines and patterns
- `docs/data-fetching.md` — data fetching rules: server components only, `/src/data/` helpers, Drizzle ORM, user data isolation
- `docs/data-mutations.md` — data mutation rules: `/src/data/` helpers, server actions in `actions.ts`, typed params (no FormData), Zod validation
- `docs/auth.md` — authentication standards: Clerk only, middleware protection, server vs. client imports, never trust client userId
- `docs/server-components.md` — server component standards: `params`/`searchParams` must be awaited (Next.js 15 Promises), async server components, no data fetching in client components
- `docs/routing.md` — routing standards: all app routes under `/dashboard`, middleware-only route protection, descriptive dynamic segments, awaiting params

## Architecture

This is a **Next.js App Router** project bootstrapped with create-next-app. Currently at the initial boilerplate stage — no application logic has been added yet.

- All routes live under `src/app/` using file-based routing
- `@/*` path alias resolves to `src/*`
- Styling via Tailwind CSS 4 with PostCSS; theme variables (background/foreground) are defined in `src/app/globals.css`
- Dark mode is handled via `prefers-color-scheme` media query in globals.css
- Root layout (`src/app/layout.tsx`) loads Geist fonts and wraps all routes
