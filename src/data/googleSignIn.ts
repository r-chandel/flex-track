import { GoogleSignin, isErrorWithCode, isSuccessResponse, statusCodes } from '@react-native-google-signin/google-signin';
import { SignInCancelled } from './backend';

let configured = false;
const configure = () => {
  if (configured) return;
  GoogleSignin.configure({ webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID });
  configured = true;
};

/** Native Google account picker → Google ID token for Firebase. */
export async function getGoogleIdToken(): Promise<string> {
  configure();
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const res = await GoogleSignin.signIn();
    if (!isSuccessResponse(res)) throw new SignInCancelled();
    const token = res.data.idToken ?? (await GoogleSignin.getTokens()).idToken;
    if (!token) throw new Error('No ID token returned by Google');
    return token;
  } catch (e) {
    if (isErrorWithCode(e) && (e.code === statusCodes.SIGN_IN_CANCELLED || e.code === statusCodes.IN_PROGRESS)) throw new SignInCancelled();
    throw e;
  }
}

export async function googleSignOut() {
  configure();
  try {
    await GoogleSignin.signOut();
  } catch {
    // Already signed out of Google; Firebase sign-out is what matters.
  }
}
