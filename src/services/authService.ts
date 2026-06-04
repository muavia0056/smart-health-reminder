import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { auth, firestore } from './firebase';
import { Gender, UserProfile } from '../types/user';

export type { Gender };

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  age?: string;
  gender?: Gender | null;
  photoURL?: string | null;
};

export const DEFAULT_TEST_EMAIL = 'test@gmail.com';
const GOOGLE_WEB_CLIENT_ID =
  '1081025273070-udfhmepff6f44siof86e8pdiea6f9g72.apps.googleusercontent.com';

let googleSignInConfigured = false;

export const configureGoogleSignIn = () => {
  if (googleSignInConfigured) return;

  GoogleSignin.configure({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    offlineAccess: false,
  });
  googleSignInConfigured = true;
};

const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const isDefaultTestEmail = (email: string) =>
  normalizeEmail(email) === DEFAULT_TEST_EMAIL;

const mapAuthError = (error: unknown) => {
  const code = (error as { code?: string })?.code;

  switch (code) {
    case 'auth/user-not-found':
    case 'auth/invalid-credential':
      return 'No account found with these credentials.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password must be at least 8 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait and try again.';
    case 'auth/requires-recent-login':
      return 'Please sign in again before making this change.';
    case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
      return 'Google Play Services is not available or needs to be updated.';
    case statusCodes.IN_PROGRESS:
      return 'Google sign-in is already in progress.';
    default:
      return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
  }
};

const profileToPublicUser = (profile: UserProfile): PublicUser => ({
  id: profile.uid,
  name: profile.name,
  email: profile.email,
  age: profile.age == null ? undefined : String(profile.age),
  gender: profile.gender ?? null,
  photoURL: profile.photoURL ?? null,
});

const firebaseUserToPublicUser = (user: FirebaseAuthTypes.User): PublicUser => ({
  id: user.uid,
  name: user.displayName ?? user.email?.split('@')[0] ?? 'User',
  email: user.email ?? '',
  photoURL: user.photoURL,
});

const getProfile = async (uid: string): Promise<UserProfile | null> => {
  const doc = await firestore().collection('users').doc(uid).get();
  return doc.exists() ? (doc.data() as UserProfile) : null;
};

const createDefaultProfile = async (
  user: FirebaseAuthTypes.User,
  details?: { name?: string; age?: string; gender?: Gender | null },
) => {
  const profile: UserProfile = {
    uid: user.uid,
    name: details?.name?.trim() || user.displayName || user.email?.split('@')[0] || 'User',
    email: normalizeEmail(user.email ?? ''),
    age: details?.age ? Number(details.age) : null,
    gender: details?.gender ?? null,
    photoURL: user.photoURL ?? null,
    createdAt: new Date().toISOString(),
    dailyWaterGoal: 8,
    sleepGoalHours: 8,
    caregiverCode: null,
    isCaregiverModeEnabled: false,
    reminderLeadTime: 10,
    defaultReminderSound: true,
    hapticFeedback: true,
  };

  await firestore().collection('users').doc(user.uid).set(profile);
  return profile;
};

export const registerUser = async (details: {
  name: string;
  email: string;
  password: string;
  age?: string;
  gender?: Gender | null;
}): Promise<PublicUser> => {
  try {
    const result = await auth().createUserWithEmailAndPassword(
      normalizeEmail(details.email),
      details.password,
    );
    await result.user.updateProfile({ displayName: details.name.trim() });
    const profile = await createDefaultProfile(result.user, details);
    return profileToPublicUser(profile);
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
};

export const loginUser = async (
  emailInput: string,
  password: string,
): Promise<PublicUser> => {
  try {
    const result = await auth().signInWithEmailAndPassword(
      normalizeEmail(emailInput),
      password,
    );
    const profile = await getProfile(result.user.uid);
    if (profile) return profileToPublicUser(profile);
    return profileToPublicUser(await createDefaultProfile(result.user));
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
};

export const loginWithGoogle = async (): Promise<PublicUser | null> => {
  try {
    configureGoogleSignIn();
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const signInResult = await GoogleSignin.signIn();

    if (signInResult.type === 'cancelled') {
      return null;
    }

    const { idToken } = signInResult.data;
    if (!idToken) {
      throw new Error('Google sign-in did not return an ID token.');
    }

    const googleCredential = auth.GoogleAuthProvider.credential(idToken);
    const result = await auth().signInWithCredential(googleCredential);
    const profile = await getProfile(result.user.uid);
    if (profile) return profileToPublicUser(profile);
    return profileToPublicUser(await createDefaultProfile(result.user));
  } catch (error) {
    if ((error as { code?: string })?.code === statusCodes.SIGN_IN_CANCELLED) {
      return null;
    }
    throw new Error(mapAuthError(error));
  }
};

export const getCurrentUser = async (): Promise<PublicUser | null> => {
  const user = auth().currentUser;
  if (!user) return null;

  const profile = await getProfile(user.uid);
  return profile ? profileToPublicUser(profile) : firebaseUserToPublicUser(user);
};

export const hasActiveAuthSession = () => Boolean(auth().currentUser);

export const updateCurrentUser = async (updates: {
  name?: string;
  age?: string;
  photoURL?: string;
}): Promise<PublicUser> => {
  const user = auth().currentUser;
  if (!user) {
    throw new Error('No user is currently logged in.');
  }

  const patch: Partial<UserProfile> = {};
  if (updates.name !== undefined) patch.name = updates.name.trim();
  if (updates.age !== undefined) patch.age = updates.age ? Number(updates.age) : null;
  if (updates.photoURL !== undefined) patch.photoURL = updates.photoURL;

  await firestore().collection('users').doc(user.uid).set(patch, { merge: true });
  if (patch.name || patch.photoURL) {
    await user.updateProfile({
      displayName: patch.name,
      photoURL: patch.photoURL,
    });
  }

  const profile = await getProfile(user.uid);
  return profile ? profileToPublicUser(profile) : firebaseUserToPublicUser(user);
};

export const sendPasswordReset = async (email: string): Promise<void> => {
  try {
    await auth().sendPasswordResetEmail(normalizeEmail(email));
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
};

export const logoutUser = () => auth().signOut();
