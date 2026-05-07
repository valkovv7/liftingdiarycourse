import { Suspense } from 'react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';
import { format } from 'date-fns';
import { DatePicker } from '@/components/date-picker';
import { WorkoutCard } from '@/components/workout-card';
import { getWorkoutsForDate } from '@/data/workouts';
import { buttonVariants } from '@/components/ui/button';

type Props = { searchParams: Promise<{ date?: string }> };

export default async function DashboardPage({ searchParams }: Props) {
  const { date } = await searchParams;
  const activeDate = date ?? format(new Date(), 'yyyy-MM-dd');
  const workouts = await getWorkoutsForDate(activeDate);

  return (
    <main className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">
      <div className="flex flex-col items-center gap-3">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Suspense>
          <DatePicker value={activeDate} />
        </Suspense>
      </div>

      {workouts.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-12">
          <p className="text-center text-muted-foreground">
            No workouts logged for this day.
          </p>
          <Link href={`/dashboard/workout/new?date=${activeDate}`} className={buttonVariants()}>
            Add new Workout
          </Link>
        </div>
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
