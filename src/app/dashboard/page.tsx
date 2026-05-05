'use client';

import { Suspense, useState } from 'react';
import { format } from 'date-fns';
import { DatePicker } from '@/components/date-picker';
import { WorkoutCard } from '@/components/workout-card';
import type { WorkoutWithDetails } from '@/app/dashboard/actions';

const MOCK_WORKOUTS: WorkoutWithDetails[] = [
  {
    id: 1,
    name: 'Morning Push',
    startedAt: new Date('2026-05-05T08:00:00'),
    completedAt: new Date('2026-05-05T09:05:00'),
    exercises: [
      {
        id: 1,
        order: 1,
        exercise: { id: 1, name: 'Bench Press' },
        sets: [
          { id: 1, setNumber: 1, weight: 80, reps: 8 },
          { id: 2, setNumber: 2, weight: 80, reps: 8 },
          { id: 3, setNumber: 3, weight: 75, reps: 10 },
        ],
      },
      {
        id: 2,
        order: 2,
        exercise: { id: 2, name: 'Overhead Press' },
        sets: [
          { id: 4, setNumber: 1, weight: 50, reps: 8 },
          { id: 5, setNumber: 2, weight: 50, reps: 7 },
        ],
      },
    ],
  },
];

const TODAY = format(new Date(), 'yyyy-MM-dd');

export default function DashboardPage() {
  const [activeDate, setActiveDate] = useState(TODAY);

  const workouts = activeDate === TODAY ? MOCK_WORKOUTS : [];

  return (
    <main className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">
      <div className="flex flex-col items-center gap-3">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Suspense>
          <DatePicker value={activeDate} onDateChange={setActiveDate} />
        </Suspense>
      </div>

      {workouts.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">
          No workouts logged for this day.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {workouts.map((w) => (
            <WorkoutCard key={w.id} workout={w} />
          ))}
        </div>
      )}
    </main>
  );
}
