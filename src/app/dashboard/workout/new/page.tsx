import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { WorkoutForm } from './WorkoutForm';

export default function NewWorkoutPage() {
  return (
    <div className="flex min-h-screen items-start justify-center p-8">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>New workout</CardTitle>
          </CardHeader>
          <CardContent>
            <WorkoutForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
