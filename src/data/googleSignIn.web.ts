// On web, Firebase's own popup flow is used instead (see firebaseBackend).
export async function getGoogleIdToken(): Promise<string> {
  throw new Error('getGoogleIdToken is native-only');
}
export async function googleSignOut() {}
