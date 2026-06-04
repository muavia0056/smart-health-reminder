/* global jest */

jest.mock('@react-native-async-storage/async-storage', () => {
  let store = {};

  return {
    getItem: jest.fn(key => Promise.resolve(store[key] ?? null)),
    setItem: jest.fn((key, value) => {
      store[key] = value;
      return Promise.resolve();
    }),
    removeItem: jest.fn(key => {
      delete store[key];
      return Promise.resolve();
    }),
    clear: jest.fn(() => {
      store = {};
      return Promise.resolve();
    }),
  };
});

jest.mock('react-native-gesture-handler', () => {
  const React = require('react');
  const { View } = require('react-native');

  const MockGestureHandler = ({ children, ...props }) =>
    React.createElement(View, props, children);

  return {
    GestureHandlerRootView: MockGestureHandler,
    PanGestureHandler: MockGestureHandler,
    TapGestureHandler: MockGestureHandler,
    LongPressGestureHandler: MockGestureHandler,
    PinchGestureHandler: MockGestureHandler,
    RotationGestureHandler: MockGestureHandler,
    FlingGestureHandler: MockGestureHandler,
    ForceTouchGestureHandler: MockGestureHandler,
    NativeViewGestureHandler: MockGestureHandler,
    State: {},
    Directions: {},
    gestureHandlerRootHOC: component => component,
  };
});

jest.mock('react-native-linear-gradient', () => 'LinearGradient');
jest.mock('react-native-chart-kit', () => ({
  BarChart: 'BarChart',
  LineChart: 'LineChart',
  PieChart: 'PieChart',
  ProgressChart: 'ProgressChart',
}));
jest.mock('react-native-vector-icons/Ionicons', () => 'Icon');
jest.mock('react-native-date-picker', () => 'DatePicker');
jest.mock('react-native-config', () => ({
  CLOUDINARY_CLOUD_NAME: 'dtaxc4s3b',
  CLOUDINARY_UPLOAD_PRESET: 'farmnest',
}));
jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(() => Promise.resolve({ assets: [] })),
}));
jest.mock('react-native-html-to-pdf', () => ({
  generatePDF: jest.fn(() => Promise.resolve({ filePath: '/mock/report.pdf' })),
}));
jest.mock('react-native-fs', () => ({
  DocumentDirectoryPath: '/mock/documents',
  DownloadDirectoryPath: '/mock/downloads',
  mkdir: jest.fn(() => Promise.resolve()),
  writeFile: jest.fn(() => Promise.resolve()),
}));
jest.mock('react-native-share', () => ({
  open: jest.fn(() => Promise.resolve({ success: true, message: 'shared' })),
}));
jest.mock('@react-native-firebase/auth', () => {
  const authInstance = {
    currentUser: null,
    createUserWithEmailAndPassword: jest.fn(),
    signInWithEmailAndPassword: jest.fn(),
    signInWithCredential: jest.fn(),
    sendPasswordResetEmail: jest.fn(() => Promise.resolve()),
    signOut: jest.fn(() => Promise.resolve()),
  };
  const auth = jest.fn(() => authInstance);
  auth.GoogleAuthProvider = {
    credential: jest.fn(idToken => ({ providerId: 'google.com', token: idToken })),
  };
  return {
    __esModule: true,
    default: auth,
  };
});
jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: {
    configure: jest.fn(),
    hasPlayServices: jest.fn(() => Promise.resolve(true)),
    signIn: jest.fn(() => Promise.resolve({ type: 'cancelled', data: null })),
  },
  statusCodes: {
    SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED',
    IN_PROGRESS: 'IN_PROGRESS',
    PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE',
    SIGN_IN_REQUIRED: 'SIGN_IN_REQUIRED',
  },
}));
jest.mock('@react-native-firebase/firestore', () => {
  const emptySnap = {
    docs: [],
    empty: true,
  };
  const missingDoc = {
    exists: jest.fn(() => false),
    data: jest.fn(() => undefined),
  };
  const query = {
    where: jest.fn(() => query),
    orderBy: jest.fn(() => query),
    limit: jest.fn(() => query),
    get: jest.fn(() => Promise.resolve(emptySnap)),
    onSnapshot: jest.fn(callback => {
      callback(emptySnap);
      return jest.fn();
    }),
    add: jest.fn(() => Promise.resolve({ id: 'mock-id', update: jest.fn() })),
    doc: jest.fn(() => docRef),
  };
  const docRef = {
    get: jest.fn(() => Promise.resolve(missingDoc)),
    set: jest.fn(() => Promise.resolve()),
    update: jest.fn(() => Promise.resolve()),
    delete: jest.fn(() => Promise.resolve()),
    collection: jest.fn(() => query),
  };
  const batch = {
    set: jest.fn(),
    delete: jest.fn(),
    commit: jest.fn(() => Promise.resolve()),
  };
  const firestore = jest.fn(() => ({
    settings: jest.fn(),
    collection: jest.fn(() => query),
    batch: jest.fn(() => batch),
  }));
  firestore.CACHE_SIZE_UNLIMITED = -1;
  firestore.FieldValue = {
    increment: jest.fn(value => ({ increment: value })),
    arrayUnion: jest.fn(value => ({ arrayUnion: value })),
  };
  return {
    __esModule: true,
    default: firestore,
  };
});
