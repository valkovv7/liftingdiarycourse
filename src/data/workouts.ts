import { db } from '@/db';
import { workouts, workoutExercises, exercises, sets } from '@/db/schema';
import { eq, and, gte, lt } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';

export type WorkoutWithDetails = {
  id: number;
  name: string | null;
  startedAt: Date | null;
  completedAt: Date | null;
  exercises: {
    id: number;
    order: number;
    exercise: { id: number; name: string };
    sets: { id: number; setNumber: number; weight: number; reps: number }[];
  }[];
};

export async function getWorkoutsForDate(date: string): Promise<WorkoutWithDetails[]> {
  const { userId } = await auth();
  if (!userId) return [];

  const dayStart = new Date(date);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(date);
  dayEnd.setHours(23, 59, 59, 999);

  const rows = await db
    .select({
      workout: workouts,
      workoutExercise: workoutExercises,
      exercise: exercises,
      set: sets,
    })
    .from(workouts)
    .leftJoin(workoutExercises, eq(workoutExercises.workoutId, workouts.id))
    .leftJoin(exercises, eq(exercises.id, workoutExercises.exerciseId))
    .leftJoin(sets, eq(sets.workoutExerciseId, workoutExercises.id))
    .where(
      and(
        eq(workouts.userId, userId),
        gte(workouts.startedAt, dayStart),
        lt(workouts.startedAt, dayEnd),
      ),
    )
    .orderBy(workouts.id, workoutExercises.order, sets.setNumber);

  const workoutMap = new Map<number, WorkoutWithDetails>();
  const weMap = new Map<number, WorkoutWithDetails['exercises'][number]>();

  for (const row of rows) {
    const w = row.workout;
    if (!workoutMap.has(w.id)) {
      workoutMap.set(w.id, {
        id: w.id,
        name: w.name,
        startedAt: w.startedAt,
        completedAt: w.completedAt,
        exercises: [],
      });
    }

    const we = row.workoutExercise;
    const ex = row.exercise;
    if (!we || !ex) continue;

    if (!weMap.has(we.id)) {
      const weEntry = { id: we.id, order: we.order, exercise: { id: ex.id, name: ex.name }, sets: [] };
      weMap.set(we.id, weEntry);
      workoutMap.get(w.id)!.exercises.push(weEntry);
    }

    const s = row.set;
    if (s) {
      weMap.get(we.id)!.sets.push({ id: s.id, setNumber: s.setNumber, weight: s.weight, reps: s.reps });
    }
  }

  return Array.from(workoutMap.values());
}

export async function getWorkout(id: number) {
  const { userId } = await auth();
  if (!userId) return notFound();

  const [workout] = await db
    .select()
    .from(workouts)
    .where(and(eq(workouts.id, id), eq(workouts.userId, userId)))
    .limit(1);

  if (!workout) return notFound();
  return workout;
}

export async function updateWorkout(id: number, data: { name?: string; startedAt: Date }) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const [workout] = await db
    .update(workouts)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(workouts.id, id), eq(workouts.userId, userId)))
    .returning();

  return workout;
}

export async function createWorkout(data: { name?: string; startedAt: Date }) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const [workout] = await db
    .insert(workouts)
    .values({ ...data, userId })
    .returning();

  return workout;
}
