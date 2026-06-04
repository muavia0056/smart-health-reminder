import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

let firestoreConfigured = false;

export const configureFirestore = () => {
  if (firestoreConfigured) return;

  firestore().settings({
    persistence: true,
    cacheSizeBytes: firestore.CACHE_SIZE_UNLIMITED,
  });
  firestoreConfigured = true;
};

export { auth, firestore };

export default { auth, firestore };
