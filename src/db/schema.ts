import {
  pgTable,
  serial,
  integer,
  text,
  real,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const exercises = pgTable('exercises', {
  id:        serial('id').primaryKey(),
  name:      text('name').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const workouts = pgTable(
  'workouts',
  {
    id:          serial('id').primaryKey(),
    userId:      text('user_id').notNull(),
    name:        text('name'),
    startedAt:   timestamp('started_at', { withTimezone: true }),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt:   timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt:   timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('workouts_user_id_idx').on(t.userId)],
);

export const workoutExercises = pgTable(
  'workout_exercises',
  {
    id:         serial('id').primaryKey(),
    workoutId:  integer('workout_id').notNull().references(() => workouts.id, { onDelete: 'cascade' }),
    exerciseId: integer('exercise_id').notNull().references(() => exercises.id, { onDelete: 'cascade' }),
    order:      integer('order').notNull(),
    createdAt:  timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('workout_exercises_workout_id_idx').on(t.workoutId)],
);

export const sets = pgTable(
  'sets',
  {
    id:                serial('id').primaryKey(),
    workoutExerciseId: integer('workout_exercise_id').notNull().references(() => workoutExercises.id, { onDelete: 'cascade' }),
    // TODO(human): add any additional set fields here (e.g. rpe, notes)
    setNumber: integer('set_number').notNull(),
    weight:    real('weight').notNull(),
    reps:      integer('reps').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('sets_workout_exercise_id_idx').on(t.workoutExerciseId)],
);

export const exercisesRelations = relations(exercises, ({ many }) => ({
  workoutExercises: many(workoutExercises),
}));

export const workoutsRelations = relations(workouts, ({ many }) => ({
  workoutExercises: many(workoutExercises),
}));

export const workoutExercisesRelations = relations(workoutExercises, ({ one, many }) => ({
  workout:  one(workouts,  { fields: [workoutExercises.workoutId],  references: [workouts.id] }),
  exercise: one(exercises, { fields: [workoutExercises.exerciseId], references: [exercises.id] }),
  sets:     many(sets),
}));

export const setsRelations = relations(sets, ({ one }) => ({
  workoutExercise: one(workoutExercises, {
    fields:     [sets.workoutExerciseId],
    references: [workoutExercises.id],
  }),
}));
