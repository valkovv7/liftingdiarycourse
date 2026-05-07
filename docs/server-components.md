# Server Component Standards

## Rule: Always `await` Params and Search Params

This project runs **Next.js 15**, where `params` and `searchParams` are **Promises**. You must `await` them before accessing any property. Accessing them synchronously will cause a runtime error.

### What This Means

- **Do:** Destructure after `await`
- **Do not:** Access properties directly on the unresolved `params` or `searchParams` object

```tsx
// CORRECT
type Props = { params: Promise<{ workoutId: string }> };

export default async function EditWorkoutPage({ params }: Props) {
  const { workoutId } = await params;
  ...
}

// WRONG — params is a Promise, not a plain object
export default async function EditWorkoutPage({ params }: { params: { workoutId: string } }) {
  const { workoutId } = params; // runtime error in Next.js 15
  ...
}
```

The same rule applies to `searchParams`:

```tsx
// CORRECT
type Props = { searchParams: Promise<{ date?: string }> };

export default async function DashboardPage({ searchParams }: Props) {
  const { date } = await searchParams;
  ...
}
```

---

## Rule: Server Components Must Be `async`

Any server component that fetches data or accesses `params`/`searchParams` must be declared `async`. This is required to use `await` at the top level.

```tsx
// CORRECT
export default async function WorkoutPage({ params }: Props) {
  const { workoutId } = await params;
  const workout = await getWorkout(Number(workoutId));
  return <EditWorkoutForm workout={workout} />;
}
```

---

## Rule: Never Fetch Data in Client Components

Client components (marked `'use client'`) must never fetch data directly. All data fetching goes in server components, which pass the data down as props.

```tsx
// CORRECT — server component fetches, client component receives props
// page.tsx (server)
const workout = await getWorkout(id);
return <EditWorkoutForm workout={workout} />;

// EditWorkoutForm.tsx (client)
'use client';
export function EditWorkoutForm({ workout }: Props) { ... }

// WRONG — fetching inside a client component
'use client';
export function EditWorkoutForm({ id }: { id: number }) {
  const [workout, setWorkout] = useState(null);
  useEffect(() => { fetch(`/api/workouts/${id}`).then(...) }, []);
}
```

---

## Summary

| Concern | Required approach |
|---|---|
| Accessing `params` | Always `await` — it is a `Promise` in Next.js 15 |
| Accessing `searchParams` | Always `await` — it is a `Promise` in Next.js 15 |
| Page/layout components that fetch | Must be `async` server components |
| Data fetching in client components | Not allowed — receive data via props |
