import { getWorkout } from '@/data/workouts';
import { EditWorkoutForm } from './EditWorkoutForm';

type Props = { params: Promise<{ workoutId: string }> };

export default async function EditWorkoutPage({ params }: Props) {
  const { workoutId } = await params;
  const workout = await getWorkout(Number(workoutId));

  return (
    <main className="max-w-lg mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-8">Edit workout</h1>
      <EditWorkoutForm workout={workout} />
    </main>
  );
}
