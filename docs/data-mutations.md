# Data Mutation Standards

## Rule: All Database Mutations Go in `/src/data/`

Every database write (insert, update, delete) must live in a helper function under the `/src/data/` directory. Server actions and other callers must never import from `@/db` directly or construct mutation queries inline.

### What This Means

- **Do:** Create helper functions in files like `src/data/workouts.ts` and export typed async functions for mutations
- **Do:** Use [Drizzle ORM](https://orm.drizzle.team/) query builders — never raw SQL strings
- **Do not:** Call `db.insert()`, `db.update()`, or `db.delete()` outside of `/src/data/`
- **Do not:** Import `db` or schema tables outside of `/src/data/`

Example mutation helpers:

```ts
// src/data/workouts.ts
import { db } from '@/db';
import { workouts } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';

export async function createWorkout(data: { name: string; startedAt: Date }) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const [workout] = await db
    .insert(workouts)
    .values({ ...data, userId })
    .returning();

  return workout;
}

export async function deleteWorkout(id: number) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  await db
    .delete(workouts)
    .where(and(eq(workouts.id, id), eq(workouts.userId, userId)));
}
```

---

## Rule: All Mutations Must Be Triggered via Server Actions

All data mutations must be invoked through [Next.js Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations). No other invocation pattern is permitted.

### What This Means

- **Do:** Define server actions in colocated `actions.ts` files next to the route or feature that uses them (e.g., `src/app/workouts/actions.ts`)
- **Do:** Call the `/src/data/` mutation helpers from within server actions
- **Do not:** Create API route handlers (`src/app/api/`) for mutation purposes
- **Do not:** Call `/src/data/` mutation helpers directly from client components
- **Do not:** Inline `db` calls inside server actions — they must delegate to `/src/data/`

```
src/app/workouts/
├── page.tsx          ← server component, renders the UI
├── actions.ts        ← server actions for this route
└── WorkoutForm.tsx   ← client component, calls actions from actions.ts
```

---

## Rule: Server Action Parameters Must Be Typed — No `FormData`

All server action parameters must use explicit TypeScript types. Using `FormData` as a parameter type is not allowed.

### What This Means

- **Do:** Define a specific TypeScript type or interface for each action's arguments
- **Do not:** Accept `FormData` as a parameter — extract form values client-side and pass typed objects instead

```ts
// CORRECT — explicit typed parameter
export async function createWorkoutAction(data: { name: string; startedAt: Date }) {
  ...
}

// WRONG — FormData parameter
export async function createWorkoutAction(formData: FormData) {
  ...
}
```

---

## Rule: All Server Actions Must Validate Arguments with Zod

Every server action must validate its arguments using [Zod](https://zod.dev/) before performing any operation. Never trust the data passed in without parsing it first.

### What This Means

- **Do:** Define a Zod schema for each action's expected input and call `.parse()` or `.safeParse()` at the top of the action
- **Do:** Throw or return an error when validation fails
- **Do not:** Pass raw arguments directly to `/src/data/` helpers without first validating them

```ts
// src/app/workouts/actions.ts
'use server';

import { z } from 'zod';
import { createWorkout } from '@/data/workouts';

const createWorkoutSchema = z.object({
  name: z.string().min(1).max(100),
  startedAt: z.coerce.date(),
});

export async function createWorkoutAction(data: { name: string; startedAt: Date }) {
  const parsed = createWorkoutSchema.parse(data);
  return createWorkout(parsed);
}
```

---

## Rule: Users Can Only Mutate Their Own Data

**This is a security requirement.** Every mutation helper in `/src/data/` that modifies user-owned data must:

1. Call `auth()` from `@clerk/nextjs/server` to get the authenticated `userId`
2. Throw (or return early) if `userId` is `null`
3. **Always** scope the mutation with `eq(table.userId, userId)` to prevent a user from modifying another user's records

There must be no path through the data layer that can mutate another user's records. The helper itself is the last line of defence — never rely on the caller to enforce this.

```ts
// CORRECT — userId scoping enforced inside the helper
export async function deleteWorkout(id: number) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  await db
    .delete(workouts)
    .where(and(eq(workouts.id, id), eq(workouts.userId, userId)));
}

// WRONG — no userId check; any caller could delete any workout
export async function deleteWorkout(id: number) {
  await db.delete(workouts).where(eq(workouts.id, id));
}
```

---

## Summary

| Concern | Required approach |
|---|---|
| Where mutation logic lives | `/src/data/` helper functions |
| How to trigger mutations | Server actions in colocated `actions.ts` files |
| How to query | Drizzle ORM — no raw SQL |
| Server action parameter types | Explicit TypeScript types — no `FormData` |
| Argument validation | Zod schema at the top of every server action |
| User data isolation | `auth()` + `eq(table.userId, userId)` inside every mutation helper |
