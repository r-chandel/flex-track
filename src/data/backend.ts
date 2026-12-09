import type { Exercise, Settings, Workout, Workouts } from '@/lib/types';

export type AppUser = { uid: string; name: string; email: string; provider: string };

export type DataListener = {
  onWorkouts: (w: Workouts) => void;
  onExercises: (custom: Exercise[]) => void;
  onSettings: (s: Partial<Settings>) => void;
  onError: (e: unknown) => void;
};

/** Thrown by signIn when the user dismisses the Google account picker. */
export class SignInCancelled extends Error {}

export interface Backend {
  /** `firebase` in production, `demo` when no Firebase config is present. */
  readonly kind: 'firebase' | 'demo';
  onAuthChange(cb: (u: AppUser | null) => void): () => void;
  signIn(): Promise<void>;
  signOut(): Promise<void>;
  /** Deletes all of the user's data and their account. */
  deleteAccount(uid: string): Promise<void>;
  subscribe(uid: string, l: DataListener): () => void;
  saveWorkout(uid: string, date: string, w: Workout): Promise<void>;
  deleteWorkout(uid: string, date: string): Promise<void>;
  /** Custom exercises only — built-ins are bundled with the app. */
  saveExercise(uid: string, e: Exercise): Promise<void>;
  saveSettings(uid: string, s: Partial<Settings>): Promise<void>;
}

export const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  new Promise<T>((res, rej) => {
    const t = setTimeout(() => rej(new Error('timeout')), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        res(v);
      },
      (e) => {
        clearTimeout(t);
        rej(e);
      },
    );
  });
