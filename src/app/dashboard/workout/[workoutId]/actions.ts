'use server';

import { z } from 'zod';
import { updateWorkout } from '@/data/workouts';
import { redirect } from 'next/navigation';

const updateWorkoutSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().max(100).optional(),
  startedAt: z.coerce.date(),
});

export async function updateWorkoutAction(data: { id: number; name?: string; startedAt: Date }) {
  const parsed = updateWorkoutSchema.parse(data);
  await updateWorkout(parsed.id, { name: parsed.name, startedAt: parsed.startedAt });
  redirect('/dashboard');
}
