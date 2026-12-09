import type { Exercise } from './types.ts';

export const HOMECATS = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Legs', 'Abs/Core', 'Other'];
export const LIBCATS = ['All', 'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Legs', 'Abs/Core', 'Cardio', 'Other'];

const RAW: [string, string, string, string[]?][] = [
  ['bench', 'Bench Press', 'Chest', ['Triceps', 'Shoulders']],
  ['incbench', 'Incline Bench Press', 'Chest', ['Shoulders']],
  ['decbench', 'Decline Bench Press', 'Chest', ['Triceps']],
  ['incdb', 'Incline Dumbbell Press', 'Chest', ['Shoulders']],
  ['fly', 'Cable Fly', 'Chest'],
  ['ohp', 'Overhead Press', 'Shoulders', ['Triceps']],
  ['dbsp', 'Dumbbell Shoulder Press', 'Shoulders', ['Triceps']],
  ['lat', 'Lateral Raise', 'Shoulders'],
  ['face', 'Face Pull', 'Shoulders', ['Back']],
  ['row', 'Barbell Row', 'Back', ['Biceps']],
  ['pulldown', 'Lat Pulldown', 'Back', ['Biceps']],
  ['pullup', 'Pull-up', 'Back', ['Biceps']],
  ['deadlift', 'Deadlift', 'Back', ['Legs']],
  ['curl', 'Barbell Curl', 'Biceps'],
  ['hammer', 'Hammer Curl', 'Biceps'],
  ['pushdown', 'Triceps Pushdown', 'Triceps'],
  ['skull', 'Skull Crusher', 'Triceps'],
  ['dips', 'Dips', 'Triceps', ['Chest']],
  ['squat', 'Back Squat', 'Legs', ['Abs/Core']],
  ['rdl', 'Romanian Deadlift', 'Legs', ['Back']],
  ['legpress', 'Leg Press', 'Legs'],
  ['legcurl', 'Leg Curl', 'Legs'],
  ['calf', 'Standing Calf Raise', 'Legs'],
  ['lunge', 'Walking Lunge', 'Legs'],
  ['hlr', 'Hanging Leg Raise', 'Abs/Core'],
  ['crunch', 'Cable Crunch', 'Abs/Core'],
  ['rower', 'Rowing Machine', 'Cardio'],
  ['farmer', 'Farmer’s Carry', 'Other'],
];

export const BUILTIN_EXERCISES: Exercise[] = RAW.map(([id, name, cat, sec]) => ({
  id,
  name,
  cat,
  sec: sec || [],
  custom: false,
  archived: false,
}));

export const UNKNOWN_EXERCISE: Exercise = { id: '?', name: 'Exercise', cat: 'Other', sec: [], custom: false, archived: false };
