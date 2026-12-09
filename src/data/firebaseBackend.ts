import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { getApps, initializeApp } from 'firebase/app';
import * as FirebaseAuth from 'firebase/auth';
import {
  GoogleAuthProvider,
  getAuth,
  initializeAuth,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  signInWithCredential,
  signInWithPopup,
  signOut as fbSignOut,
  type Auth,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  initializeFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import type { Exercise, Settings, Workout, Workouts } from '@/lib/types';
import { SignInCancelled, type AppUser, type Backend } from './backend';
import { getGoogleIdToken, googleSignOut } from './googleSignIn';

const config = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseConfigured = !!config.apiKey && !!config.projectId;

const isWeb = Platform.OS === 'web';
const code = (e: unknown) => (e && typeof e === 'object' && 'code' in e ? String((e as { code: unknown }).code) : '');

/**
 * Firestore layout (see firestore.rules):
 *   users/{uid}                    settings: unit, theme, weekStart, target
 *   users/{uid}/workouts/{date}    { status, exercises: [{ exId, sets: [{ w (kg), r }] }], updatedAt }
 *   users/{uid}/exercises/{id}     custom exercises { name, cat, sec, archived }
 */
export function createFirebaseBackend(): Backend {
  const app = getApps()[0] ?? initializeApp(config);
  let auth: Auth;
  if (isWeb) auth = getAuth(app);
  else {
    try {
      // getReactNativePersistence is only exported from the react-native build of firebase/auth.
      const persistence = (FirebaseAuth as unknown as { getReactNativePersistence: (s: unknown) => FirebaseAuth.Persistence }).getReactNativePersistence(AsyncStorage);
      auth = initializeAuth(app, { persistence });
    } catch {
      auth = getAuth(app);
    }
  }
  const db = initializeFirestore(app, { ignoreUndefinedProperties: true });

  const userDoc = (uid: string) => doc(db, 'users', uid);
  const workoutsCol = (uid: string) => collection(db, 'users', uid, 'workouts');
  const exercisesCol = (uid: string) => collection(db, 'users', uid, 'exercises');

  const toUser = (u: FirebaseAuth.User): AppUser => ({
    uid: u.uid,
    name: u.displayName || u.email?.split('@')[0] || 'Athlete',
    email: u.email || '',
    provider: u.providerData.some((p) => p.providerId === 'google.com') ? 'Signed in with Google' : 'Signed in',
  });

  const googleCredential = async () => GoogleAuthProvider.credential(await getGoogleIdToken());

  const purge = async (uid: string) => {
    for (const col of [workoutsCol(uid), exercisesCol(uid)]) {
      const snap = await getDocs(col);
      for (let i = 0; i < snap.docs.length; i += 400) {
        const b = writeBatch(db);
        snap.docs.slice(i, i + 400).forEach((d) => b.delete(d.ref));
        await b.commit();
      }
    }
    await deleteDoc(userDoc(uid));
  };

  return {
    kind: 'firebase',
    onAuthChange(cb) {
      return onAuthStateChanged(auth, (u) => cb(u ? toUser(u) : null));
    },
    async signIn() {
      try {
        if (isWeb) await signInWithPopup(auth, new GoogleAuthProvider());
        else await signInWithCredential(auth, await googleCredential());
      } catch (e) {
        if (e instanceof SignInCancelled || code(e) === 'auth/popup-closed-by-user' || code(e) === 'auth/cancelled-popup-request') throw new SignInCancelled();
        throw e;
      }
    },
    async signOut() {
      await fbSignOut(auth);
      if (!isWeb) await googleSignOut();
    },
    async deleteAccount(uid) {
      const u = auth.currentUser;
      if (!u) return;
      // Re-authenticate first so the account deletion can't fail after the data is gone.
      try {
        if (isWeb) await reauthenticateWithPopup(u, new GoogleAuthProvider());
        else await reauthenticateWithCredential(u, await googleCredential());
      } catch (e) {
        if (e instanceof SignInCancelled || code(e) === 'auth/popup-closed-by-user') throw new SignInCancelled();
        throw e;
      }
      await purge(uid);
      await u.delete();
      if (!isWeb) await googleSignOut();
    },
    subscribe(uid, l) {
      const unsubs = [
        onSnapshot(
          workoutsCol(uid),
          (snap) => {
            const W: Workouts = {};
            snap.forEach((d) => {
              const x = d.data();
              W[d.id] = { status: x.status === 'completed' ? 'completed' : 'in-progress', exercises: Array.isArray(x.exercises) ? x.exercises : [] };
            });
            l.onWorkouts(W);
          },
          l.onError,
        ),
        onSnapshot(
          exercisesCol(uid),
          (snap) => {
            const list: Exercise[] = [];
            snap.forEach((d) => {
              const x = d.data();
              list.push({ id: d.id, name: String(x.name || 'Exercise'), cat: String(x.cat || 'Other'), sec: Array.isArray(x.sec) ? x.sec : [], custom: true, archived: !!x.archived });
            });
            l.onExercises(list);
          },
          l.onError,
        ),
        onSnapshot(
          userDoc(uid),
          (snap) => {
            const x = snap.data() || {};
            const s: Partial<Settings> = {};
            if (x.unit === 'kg' || x.unit === 'lb') s.unit = x.unit;
            if (x.theme === 'system' || x.theme === 'light' || x.theme === 'dark') s.theme = x.theme;
            if (x.weekStart === 'Mon' || x.weekStart === 'Sun') s.weekStart = x.weekStart;
            if (typeof x.target === 'number') s.target = x.target;
            l.onSettings(s);
          },
          l.onError,
        ),
      ];
      return () => unsubs.forEach((u) => u());
    },
    async saveWorkout(uid, date, w: Workout) {
      await setDoc(doc(workoutsCol(uid), date), { status: w.status, exercises: w.exercises, updatedAt: serverTimestamp() });
    },
    async deleteWorkout(uid, date) {
      await deleteDoc(doc(workoutsCol(uid), date));
    },
    async saveExercise(uid, e) {
      await setDoc(doc(exercisesCol(uid), e.id), { name: e.name, cat: e.cat, sec: e.sec, archived: e.archived, updatedAt: serverTimestamp() });
    },
    async saveSettings(uid, s) {
      await setDoc(userDoc(uid), { ...s, updatedAt: serverTimestamp() }, { merge: true });
    },
  };
}
