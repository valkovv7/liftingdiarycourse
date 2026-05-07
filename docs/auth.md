# Authentication Standards

## Rule: Clerk is the Only Auth Provider

This app uses [Clerk](https://clerk.com/) for all authentication. No other auth library, custom session handling, or JWT logic is permitted.

- **Do not** implement custom login/signup forms
- **Do not** manage sessions, tokens, or cookies manually
- **Do not** use `next-auth`, `lucia`, or any other auth library

---

## Rule: Protect Routes via Clerk Middleware

All protected routes must be guarded in `src/middleware.ts` using Clerk's `clerkMiddleware`. Never replicate auth checks at the page level as a substitute for middleware protection.

```ts
// src/middleware.ts
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isPublicRoute = createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)']);

export default clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect();
  }
});

export const config = {
  matcher: ['/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)', '/(api|trpc)(.*)'],
};
```

---

## Rule: Server vs. Client Auth Imports

Clerk exposes different APIs depending on the rendering context. Using the wrong import will cause a runtime error.

| Context | Import | Hook/Function |
|---|---|---|
| Server Component / Server Action / `/src/data/` helper | `@clerk/nextjs/server` | `auth()` |
| Client Component | `@clerk/nextjs` | `useAuth()`, `useUser()` |
| Middleware | `@clerk/nextjs/server` | `clerkMiddleware`, `createRouteMatcher` |

```ts
// Server component or /src/data/ helper — correct
import { auth } from '@clerk/nextjs/server';
const { userId } = await auth();

// Client component — correct
'use client';
import { useAuth } from '@clerk/nextjs';
const { userId } = useAuth();
```

---

## Rule: Never Trust the Client for User Identity

`userId` must always be resolved server-side via `auth()` from `@clerk/nextjs/server`. Never accept a `userId` as a prop, URL parameter, or request body field — a caller could pass any value.

```ts
// CORRECT — userId comes from the verified server session
export async function deleteWorkout(id: number) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthenticated');
  // ...
}

// WRONG — userId from the client is untrusted input
export async function deleteWorkout(id: number, userId: string) {
  // ...
}
```

---

## Rule: Use Clerk's Built-in UI Components for Sign-In / Sign-Up

Mount `<SignIn />` and `<SignUp />` from `@clerk/nextjs` directly. Do not build custom auth forms.

```tsx
// src/app/sign-in/[[...sign-in]]/page.tsx
import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return <SignIn />;
}
```

Place these pages at the catch-all routes Clerk expects:
- `/sign-in/[[...sign-in]]`
- `/sign-up/[[...sign-up]]`

---

## Summary

| Concern | Required approach |
|---|---|
| Auth provider | Clerk only |
| Route protection | `clerkMiddleware` in `src/middleware.ts` |
| Server-side identity | `auth()` from `@clerk/nextjs/server` |
| Client-side identity | `useAuth()` / `useUser()` from `@clerk/nextjs` |
| Sign-in / sign-up UI | `<SignIn />` / `<SignUp />` Clerk components |
| Passing userId from client | Never — always resolve server-side |
