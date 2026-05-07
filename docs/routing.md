# Routing Standards

## Rule: All App Routes Live Under `/dashboard`

Every application route must be nested under `/dashboard`. There are no top-level application pages outside of auth routes.

```
src/app/
├── sign-in/[[...sign-in]]/page.tsx   ✓ auth — public
├── sign-up/[[...sign-up]]/page.tsx   ✓ auth — public
└── dashboard/
    ├── page.tsx                       ✓ dashboard home
    ├── workout/
    │   ├── page.tsx                   ✓ workout list
    │   └── [workoutId]/
    │       └── page.tsx               ✓ workout detail
    └── ...                            ✓ all other routes here
```

- **Do not** create pages at the root `src/app/` level (other than auth routes)
- **Do not** create feature routes outside `/dashboard`

---

## Rule: All `/dashboard` Routes Are Protected via Middleware

Route protection is enforced exclusively in `src/middleware.ts` using Clerk's `clerkMiddleware`. Page components must never replicate auth checks as a substitute for middleware — see `docs/auth.md` for the canonical middleware pattern.

Only the Clerk auth routes (`/sign-in`, `/sign-up`) and Next.js internals (`_next`, static assets) are public. Every other path — including all `/dashboard` sub-routes — requires an authenticated session.

```ts
// src/middleware.ts — the single source of route protection
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isPublicRoute = createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)']);

export default clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect();
  }
});
```

---

## Rule: Dynamic Segments Use Descriptive Names

Dynamic route segments must use descriptive, resource-specific names — not generic placeholders like `[id]`.

```
✓  dashboard/workout/[workoutId]/page.tsx
✗  dashboard/workout/[id]/page.tsx

✓  dashboard/exercise/[exerciseId]/page.tsx
✗  dashboard/exercise/[slug]/page.tsx
```

---

## Rule: Route Params Must Be Awaited

In Next.js 15, `params` and `searchParams` are Promises. Always await them before accessing values. See `docs/server-components.md` for the full pattern.

```tsx
// ✓ Correct
export default async function WorkoutPage({ params }: { params: Promise<{ workoutId: string }> }) {
  const { workoutId } = await params;
  // ...
}

// ✗ Wrong — will throw in Next.js 15
export default async function WorkoutPage({ params }: { params: { workoutId: string } }) {
  const { workoutId } = params;
  // ...
}
```

---

## Summary

| Concern | Required approach |
|---|---|
| Application routes | All under `/dashboard` |
| Route protection | `clerkMiddleware` in `src/middleware.ts` only |
| Dynamic segment names | Descriptive (`[workoutId]`, not `[id]`) |
| Accessing `params` / `searchParams` | Always `await` (Next.js 15 Promises) |
| Auth pages | `/sign-in/[[...sign-in]]`, `/sign-up/[[...sign-up]]` |
