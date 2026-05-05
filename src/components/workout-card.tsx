import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { WorkoutWithDetails } from '@/app/dashboard/actions';

type Props = { workout: WorkoutWithDetails };

export function WorkoutCard({ workout }: Props) {
  const duration =
    workout.startedAt && workout.completedAt
      ? Math.round((workout.completedAt.getTime() - workout.startedAt.getTime()) / 60000)
      : null;

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div>
          <h2 className="text-lg font-semibold">{workout.name ?? 'Unnamed Workout'}</h2>
          {workout.startedAt && (
            <p className="text-sm text-muted-foreground">
              {workout.startedAt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              {duration !== null && ` · ${duration} min`}
            </p>
          )}
        </div>
        <Badge variant="secondary">
          {workout.exercises.length} exercise{workout.exercises.length !== 1 ? 's' : ''}
        </Badge>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        {workout.exercises.map((we) => (
          <div key={we.id}>
            <p className="font-medium text-sm mb-1">{we.exercise.name}</p>
            <div className="flex flex-wrap gap-2">
              {we.sets.map((s) => (
                <Badge key={s.id} variant="outline">
                  {s.weight} kg × {s.reps}
                </Badge>
              ))}
              {we.sets.length === 0 && (
                <span className="text-xs text-muted-foreground">No sets recorded</span>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
