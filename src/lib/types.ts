export type Unit = 'kg' | 'lb';
export type ThemePref = 'system' | 'light' | 'dark';
export type WeekStart = 'Mon' | 'Sun';

/** One performed set. Weight is always stored in kg (0 = bodyweight). */
export type SetEntry = { w: number; r: number };
export type WorkoutExercise = { exId: string; sets: SetEntry[] };
export type WorkoutStatus = 'completed' | 'in-progress';
export type Workout = { status: WorkoutStatus; exercises: WorkoutExercise[] };
/** A local, unsaved copy of a day's workout. `none` = nothing saved yet. */
export type Draft = { status: WorkoutStatus | 'none'; exercises: WorkoutExercise[] };
/** Map of `YYYY-MM-DD` → workout. */
export type Workouts = Record<string, Workout>;

export type Exercise = {
  id: string;
  name: string;
  cat: string;
  sec: string[];
  custom: boolean;
  archived: boolean;
};

export type Settings = { unit: Unit; theme: ThemePref; weekStart: WeekStart; target: number };
export const DEFAULT_SETTINGS: Settings = { unit: 'kg', theme: 'dark', weekStart: 'Mon', target: 4 };
