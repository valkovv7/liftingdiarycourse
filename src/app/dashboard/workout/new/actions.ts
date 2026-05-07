'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { createWorkout } from '@/data/workouts';

const createWorkoutSchema = z.object({
  name: z.string().max(100).optional(),
  startedAt: z.coerce.date(),
});

export async function createWorkoutAction(data: { name?: string; startedAt: Date }) {
  const parsed = createWorkoutSchema.parse(data);
  const workout = await createWorkout(parsed);
  redirect(`/dashboard?date=${parsed.startedAt.toISOString().split('T')[0]}`);
}
