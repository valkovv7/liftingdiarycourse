# Data Fetching Standards

## Rule: Server Components Only

All data fetching in this app **must** be done exclusively via **React Server Components**. No other data fetching pattern is permitted.

### What This Means

- **Do:** Fetch data in `async` server components by calling helper functions from `/src/data/`
- **Do not:** Create API route handlers (`src/app/api/`) for data fetching purposes
- **Do not:** Fetch data in client components (e.g., `useEffect` + `fetch`, SWR, React Query, etc.)
- **Do not:** Use Next.js Route Handlers as a data layer

The only correct pattern is:

```tsx
// src/app/dashboard/page.tsx
import { getWorkoutsForDate } from '@/data/workouts';

export default async function DashboardPage() {
  const workouts = await getWorkoutsForDate('2026-05-05');
  return <WorkoutList workouts={workouts} />;
}
```

---

## Rule: All Database Queries Go in `/src/data/`

Every database query must live in a helper function under the `/src/data/` directory. Pages and components must never import from `@/db` directly or construct queries inline.

### What This Means

- **Do:** Create a file like `src/data/workouts.ts` and export typed async functions
- **Do:** Use [Drizzle ORM](https://orm.drizzle.team/) query builders — never raw SQL strings
- **Do not:** Call `db.execute(sql`...`)` or pass raw SQL anywhere
- **Do not:** Import `db` or schema tables outside of `/src/data/`

Example helper:

```ts
// src/data/workouts.ts
import { db } from '@/db';
import { workouts } from '@/db/schema';
import { eq, and, gte, lt } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';

export async function getWorkoutsForDate(date: string) {
  const { userId } = await auth();
  if (!userId) return [];

  const dayStart = new Date(`${date}T00:00:00`);
  const dayEnd = new Date(`${date}T23:59:59.999`);

  return db
    .select()
    .from(workouts)
    .where(
      and(
        eq(workouts.userId, userId),
        gte(workouts.startedAt, dayStart),
        lt(workouts.startedAt, dayEnd),
      ),
    );
}
```

---

## Rule: Users Can Only Access Their Own Data

**This is a security requirement.** Every query in `/src/data/` that returns user-owned data must:

1. Call `auth()` from `@clerk/nextjs/server` to get the authenticated `userId`
2. Return an empty result (or throw) if `userId` is `null`
3. **Always** include `eq(table.userId, userId)` as a `where` condition

There must be no path through the data layer that can return another user's records. Relying on the caller to filter is not acceptable — the helper itself is the last line of defence.

```ts
// CORRECT — userId is always enforced inside the helper
export async function getWorkout(id: number) {
  const { userId } = await auth();
  if (!userId) return null;

  return db.query.workouts.findFirst({
    where: and(eq(workouts.id, id), eq(workouts.userId, userId)),
  });
}

// WRONG — caller could forget to pass userId, or pass the wrong one
export async function getWorkout(id: number, userId: string) {
  return db.query.workouts.findFirst({ where: eq(workouts.id, id) });
}
```

---

## Summary

| Concern | Required approach |
|---|---|
| Where to fetch data | Server components only |
| Where queries live | `/src/data/` helper functions |
| How to query | Drizzle ORM — no raw SQL |
| User data isolation | `auth()` + `eq(table.userId, userId)` inside every helper |
