import type { Backend } from './backend';
import { createDemoBackend } from './demoBackend';
import { createFirebaseBackend, firebaseConfigured } from './firebaseBackend';

export const backend: Backend = firebaseConfigured ? createFirebaseBackend() : createDemoBackend();
export * from './backend';
