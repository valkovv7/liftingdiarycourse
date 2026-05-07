'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { updateWorkoutAction } from './actions';

type Props = {
  workout: { id: number; name: string | null; startedAt: Date | null };
};

export function EditWorkoutForm({ workout }: Props) {
  const [name, setName] = useState(workout.name ?? '');
  const [startedAt, setStartedAt] = useState(() => {
    const d = workout.startedAt ?? new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  });

  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      await updateWorkoutAction({ id: workout.id, name: name || undefined, startedAt: new Date(startedAt) });
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
        setPending(false);
      } else {
        throw err;
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Workout name (optional)</Label>
        <Input
          id="name"
          placeholder="e.g. Push day"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="startedAt">Started at</Label>
        <Input
          id="startedAt"
          type="datetime-local"
          value={startedAt}
          onChange={(e) => setStartedAt(e.target.value)}
          required
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? 'Saving…' : 'Save changes'}
      </Button>
    </form>
  );
}
